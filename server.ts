import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { DEFAULT_CREATOR_CONFIG } from './src/config/defaultSiteConfig.ts';
import type { CreatorSiteConfig, InquirySubmission } from './src/types/site.ts';
import {
  hashPassword,
  sanitizeSiteConfig,
  signAdminToken,
  verifyAdminToken,
  verifyEnvPasscode,
  verifyPassword,
  type StoredAdminCredential,
} from './src/utils/authCrypto.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const PUBLIC_UPLOADS_DIR = path.resolve(__dirname, 'public', 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'site-store.json');
const SAVED_PUBLIC_CONFIG_PATH = path.resolve(__dirname, 'src', 'config', 'savedPublicConfig.json');
const DIST_DIR = path.resolve(__dirname, 'dist');
const PORT = Number(process.env.PORT || 3000);
const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

interface SiteStore {
  config: CreatorSiteConfig;
  adminCredential: StoredAdminCredential | null;
  sessionEpoch: string;
  inquiries: InquirySubmission[];
}

function deriveSessionSecret(): Buffer {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured) {
    return crypto.createHash('sha256').update(configured).digest();
  }
  return crypto.randomBytes(32);
}

const SESSION_SECRET = deriveSessionSecret();

let storeQueue: Promise<void> = Promise.resolve();

async function ensureDirectories(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.mkdir(PUBLIC_UPLOADS_DIR, { recursive: true });
}

async function loadFallbackConfig(): Promise<CreatorSiteConfig> {
  try {
    const raw = await fs.readFile(SAVED_PUBLIC_CONFIG_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return sanitizeSiteConfig(parsed, DEFAULT_CREATOR_CONFIG);
  } catch {
    return DEFAULT_CREATOR_CONFIG;
  }
}

// Mirrors ONLY sanitized public site configuration (never adminCredential, sessionEpoch, or inquiries)
async function writeSavedPublicConfig(config: CreatorSiteConfig): Promise<void> {
  try {
    await fs.mkdir(path.dirname(SAVED_PUBLIC_CONFIG_PATH), { recursive: true });
    const safePublicOnly = sanitizeSiteConfig(config, DEFAULT_CREATOR_CONFIG);
    const tmpPath = `${SAVED_PUBLIC_CONFIG_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(safePublicOnly, null, 2), 'utf8');
    await fs.rename(tmpPath, SAVED_PUBLIC_CONFIG_PATH);
  } catch {
    // Ignore write failure on read-only production filesystems
  }
}

// Copies legacy /data/uploads files into /public/uploads and mirrors existing public config on startup
async function migrateLegacyUploadsAndConfig(): Promise<void> {
  try {
    const legacyFiles = await fs.readdir(UPLOADS_DIR);
    for (const file of legacyFiles) {
      if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(file)) continue;
      const src = path.resolve(UPLOADS_DIR, file);
      const dest = path.resolve(PUBLIC_UPLOADS_DIR, file);
      try {
        await fs.access(dest);
      } catch {
        await fs.copyFile(src, dest);
      }
    }
  } catch {
    // Ignore missing legacy uploads
  }

  try {
    await fs.access(SAVED_PUBLIC_CONFIG_PATH);
  } catch {
    try {
      const raw = await fs.readFile(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<SiteStore>;
      if (parsed.config) {
        const sanitized = sanitizeSiteConfig(parsed.config, DEFAULT_CREATOR_CONFIG);
        await writeSavedPublicConfig(sanitized);
      }
    } catch {
      // No existing store yet
    }
  }
}

async function readStore(): Promise<SiteStore> {
  await ensureDirectories();
  const fallbackConfig = await loadFallbackConfig();
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<SiteStore>;
    return {
      config: sanitizeSiteConfig(parsed.config, fallbackConfig),
      adminCredential:
        parsed.adminCredential &&
        typeof parsed.adminCredential.salt === 'string' &&
        typeof parsed.adminCredential.hash === 'string'
          ? parsed.adminCredential
          : null,
      sessionEpoch:
        typeof parsed.sessionEpoch === 'string' && parsed.sessionEpoch.trim()
          ? parsed.sessionEpoch
          : 'epoch-1',
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
    };
  } catch {
    return {
      config: fallbackConfig,
      adminCredential: null,
      sessionEpoch: 'epoch-1',
      inquiries: [],
    };
  }
}

async function writeStore(store: SiteStore): Promise<void> {
  await ensureDirectories();
  const tmpPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  await fs.rename(tmpPath, STORE_PATH);
}

function withStoreUpdate<T>(updater: (store: SiteStore) => Promise<T> | T): Promise<T> {
  const run = storeQueue.then(async () => {
    const store = await readStore();
    const result = await updater(store);
    await writeStore(store);
    return result;
  });
  storeQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

// Per-IP and global login brute-force limiter
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const GLOBAL_RATE_LIMIT_MAX = 15;
let globalAttempts = { count: 0, resetAt: 0 };

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0]!.trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (now <= globalAttempts.resetAt && globalAttempts.count >= GLOBAL_RATE_LIMIT_MAX) {
    return true;
  }
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    return false;
  }
  return entry.count >= RATE_LIMIT_MAX;
}

function recordFailedAttempt(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
  } else {
    entry.count += 1;
  }
  if (now > globalAttempts.resetAt) {
    globalAttempts = { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS };
  } else {
    globalAttempts.count += 1;
  }
}

function clearFailedAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

function getEnvPasscode(): string {
  let raw = process.env.ADMIN_PASSCODE?.trim() || '';
  if (
    raw.length >= 2 &&
    ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'")))
  ) {
    raw = raw.slice(1, -1).trim();
  }
  if (!raw || /^MY_/i.test(raw) || /^(placeholder|changeme|unset|none|null|undefined)$/i.test(raw)) {
    return '';
  }
  return raw;
}

async function requireOwnerAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Owner authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  try {
    const store = await readStore();
    const verified = verifyAdminToken(token, SESSION_SECRET, store.sessionEpoch);
    if (!verified) {
      res.status(401).json({ error: 'Session expired or revoked. Please sign in again.' });
      return;
    }
    next();
  } catch {
    res.status(500).json({ error: 'Could not verify owner session.' });
  }
}

async function startServer(): Promise<void> {
  await ensureDirectories();
  await migrateLegacyUploadsAndConfig();
  const app = express();
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public site configuration (never leaks adminCredential or inquiries)
  app.get('/api/site-config', async (_req, res) => {
    try {
      const store = await readStore();
      res.json(store.config);
    } catch {
      res.status(500).json({ error: 'Could not load site configuration.' });
    }
  });

  // Check whether first-run owner password claim is needed
  app.get('/api/auth/status', async (_req, res) => {
    try {
      const envLocked = Boolean(getEnvPasscode());
      const store = await readStore();
      const needsSetup = !envLocked && !store.adminCredential;
      res.json({ needsSetup, envLocked });
    } catch {
      res.status(500).json({ error: 'Could not determine authentication status.' });
    }
  });

  // First-run owner password claim (atomically locks itself once claimed)
  app.post('/api/auth/claim', async (req, res) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }

    try {
      const envPasscode = getEnvPasscode();
      if (envPasscode) {
        res.status(409).json({ error: 'Owner passcode is already configured via environment secret.' });
        return;
      }

      const result = await withStoreUpdate((store) => {
        if (store.adminCredential) {
          return { conflict: true as const, sessionEpoch: store.sessionEpoch };
        }
        const { salt, hash } = hashPassword(password);
        const nextEpoch = crypto.randomBytes(12).toString('hex');
        store.adminCredential = {
          salt,
          hash,
          claimedAt: new Date().toISOString(),
        };
        store.sessionEpoch = nextEpoch;
        return { conflict: false as const, sessionEpoch: nextEpoch };
      });

      if (result.conflict) {
        res.status(409).json({ error: 'Owner password is already claimed. Please sign in.' });
        return;
      }

      clearFailedAttempts(ip);
      const token = signAdminToken(
        { role: 'owner', exp: Date.now() + TOKEN_TTL_MS, v: result.sessionEpoch },
        SESSION_SECRET
      );
      res.status(201).json({ token });
    } catch {
      res.status(500).json({ error: 'Could not claim owner password.' });
    }
  });

  // Owner sign-in
  app.post('/api/auth/login', async (req, res) => {
    const ip = getClientIp(req);
    if (isRateLimited(ip)) {
      res.setHeader('Retry-After', '900');
      res.status(429).json({ error: 'Too many wrong attempts. Login locked for 15 minutes for safety.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    try {
      const envPasscode = getEnvPasscode();
      const store = await readStore();
      let valid = false;

      if (envPasscode) {
        valid = verifyEnvPasscode(password, envPasscode);
      } else {
        if (!store.adminCredential) {
          res.status(409).json({ error: 'Owner password not set up yet.' });
          return;
        }
        valid = verifyPassword(
          password,
          store.adminCredential.salt,
          store.adminCredential.hash
        );
      }

      if (!valid) {
        recordFailedAttempt(ip);
        await sleep(400);
        res.status(401).json({ error: 'Incorrect owner password.' });
        return;
      }

      clearFailedAttempts(ip);
      const token = signAdminToken(
        { role: 'owner', exp: Date.now() + TOKEN_TTL_MS, v: store.sessionEpoch },
        SESSION_SECRET
      );
      res.json({ token });
    } catch {
      res.status(500).json({ error: 'Authentication failed.' });
    }
  });

  app.get('/api/auth/me', requireOwnerAuth, (_req, res) => {
    res.json({
      authenticated: true,
      role: 'owner',
      envLocked: Boolean(getEnvPasscode()),
    });
  });

  // Protected: Change claimed owner password & immediately revoke all older tokens
  app.post('/api/auth/change-password', requireOwnerAuth, async (req, res) => {
    if (getEnvPasscode()) {
      res.status(409).json({
        error:
          'Passcode is managed by the server ADMIN_PASSCODE secret. Update it in Settings -> Secrets and click Revoke Sessions.',
      });
      return;
    }

    const currentPassword =
      typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword =
      typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!currentPassword || newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({
        error: 'Enter your current password and a new password (8–128 characters).',
      });
      return;
    }

    try {
      const outcome = await withStoreUpdate((store) => {
        if (
          !store.adminCredential ||
          !verifyPassword(
            currentPassword,
            store.adminCredential.salt,
            store.adminCredential.hash
          )
        ) {
          return { ok: false as const, sessionEpoch: store.sessionEpoch };
        }
        const { salt, hash } = hashPassword(newPassword);
        const nextEpoch = crypto.randomBytes(12).toString('hex');
        store.adminCredential = {
          salt,
          hash,
          claimedAt: new Date().toISOString(),
        };
        store.sessionEpoch = nextEpoch;
        return { ok: true as const, sessionEpoch: nextEpoch };
      });

      if (!outcome.ok) {
        await sleep(400);
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }

      const token = signAdminToken(
        { role: 'owner', exp: Date.now() + TOKEN_TTL_MS, v: outcome.sessionEpoch },
        SESSION_SECRET
      );
      res.json({ token });
    } catch {
      res.status(500).json({ error: 'Could not update owner password.' });
    }
  });

  // Protected: Immediately revoke all other active owner tokens across all browsers/devices
  app.post('/api/auth/revoke-sessions', requireOwnerAuth, async (_req, res) => {
    try {
      const nextEpoch = await withStoreUpdate((store) => {
        const rotated = crypto.randomBytes(12).toString('hex');
        store.sessionEpoch = rotated;
        return rotated;
      });
      const token = signAdminToken(
        { role: 'owner', exp: Date.now() + TOKEN_TTL_MS, v: nextEpoch },
        SESSION_SECRET
      );
      res.json({ token });
    } catch {
      res.status(500).json({ error: 'Could not revoke active sessions.' });
    }
  });

  // Protected: Update site config
  app.put('/api/site-config', requireOwnerAuth, async (req, res) => {
    try {
      const saved = await withStoreUpdate((store) => {
        const nextConfig = sanitizeSiteConfig(req.body, DEFAULT_CREATOR_CONFIG);
        store.config = nextConfig;
        return nextConfig;
      });
      await writeSavedPublicConfig(saved);
      res.json(saved);
    } catch {
      res.status(500).json({ error: 'Could not save site configuration.' });
    }
  });

  // Protected: Reset site config to default while preserving admin credentials & inquiries
  app.post('/api/site-config/reset', requireOwnerAuth, async (_req, res) => {
    try {
      const reset = await withStoreUpdate((store) => {
        store.config = DEFAULT_CREATOR_CONFIG;
        return store.config;
      });
      await writeSavedPublicConfig(reset);
      res.json(reset);
    } catch {
      res.status(500).json({ error: 'Could not reset site configuration.' });
    }
  });

  // Protected: Upload owner portrait image (JPEG/PNG/WebP <= 3MB)
  app.post('/api/upload-photo', requireOwnerAuth, async (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Please upload a valid JPG, PNG, or WebP image.' });
      return;
    }

    const rawExt = match[1]!.toLowerCase();
    const ext = rawExt === 'jpeg' ? 'jpg' : rawExt;
    const buffer = Buffer.from(match[2]!, 'base64');

    if (buffer.length === 0 || buffer.length > 3 * 1024 * 1024) {
      res.status(400).json({ error: 'Image must be smaller than 3MB.' });
      return;
    }

    try {
      await ensureDirectories();
      const filename = `photo-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
      const targetPath = path.resolve(PUBLIC_UPLOADS_DIR, filename);
      if (!targetPath.startsWith(PUBLIC_UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid upload path.' });
        return;
      }
      await fs.writeFile(targetPath, buffer);
      res.status(201).json({ url: `/api/uploads/${filename}` });
    } catch {
      res.status(500).json({ error: 'Could not store uploaded photo.' });
    }
  });

  // Safe image delivery for uploaded owner portraits
  app.get('/api/uploads/:filename', async (req, res) => {
    const filename = req.params.filename;
    if (!/^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/.test(filename)) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }

    const candidateDirs = [PUBLIC_UPLOADS_DIR, path.resolve(DIST_DIR, 'uploads'), UPLOADS_DIR];
    for (const dir of candidateDirs) {
      const resolved = path.resolve(dir, filename);
      if (!resolved.startsWith(dir + path.sep)) continue;
      try {
        await fs.access(resolved);
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.sendFile(resolved);
        return;
      } catch {
        // Try next directory
      }
    }

    res.status(404).json({ error: 'Image not found.' });
  });

  // Public contact / collaboration inquiry submission
  app.post('/api/inquiries', async (req, res) => {
    const body = req.body ?? {};
    const kind = body.kind === 'brand' ? 'brand' : 'career';
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 120) : '';
    const email = typeof body.email === 'string' ? body.email.trim().slice(0, 160) : '';
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 3000) : '';
    const brandName =
      typeof body.brandName === 'string' ? body.brandName.trim().slice(0, 120) : undefined;
    const subject =
      typeof body.subject === 'string' ? body.subject.trim().slice(0, 160) : undefined;
    const phone =
      typeof body.phone === 'string' ? body.phone.trim().slice(0, 40) : undefined;
    const company =
      typeof body.company === 'string' ? body.company.trim().slice(0, 120) : undefined;
    const campaignType =
      typeof body.campaignType === 'string' ? body.campaignType.trim().slice(0, 80) : undefined;

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
      res.status(400).json({ error: 'Please provide your name, valid email, and message.' });
      return;
    }
    if (kind === 'brand' && !brandName) {
      res.status(400).json({ error: 'Brand name is required for collaboration inquiries.' });
      return;
    }

    try {
      const submission: InquirySubmission = {
        id: `inq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
        kind,
        name,
        email,
        message,
        brandName,
        subject,
        phone,
        company,
        campaignType,
        createdAt: new Date().toISOString(),
      };
      await withStoreUpdate((store) => {
        store.inquiries = [submission, ...store.inquiries].slice(0, 200);
      });
      res.status(201).json({ ok: true, id: submission.id });
    } catch {
      res.status(500).json({ error: 'Could not save your message.' });
    }
  });

  // Protected: Owner inbox for inquiries
  app.get('/api/inquiries', requireOwnerAuth, async (_req, res) => {
    try {
      const store = await readStore();
      res.json({ inquiries: store.inquiries });
    } catch {
      res.status(500).json({ error: 'Could not fetch inquiries.' });
    }
  });

  // Unmatched API routes always return JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(DIST_DIR));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
