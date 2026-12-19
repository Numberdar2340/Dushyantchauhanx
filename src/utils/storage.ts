import type { CreatorSiteConfig, InquirySubmission } from '../types/site';

const THEME_KEY = 'creator_portfolio_theme_v1';

export interface AuthStatusResponse {
  needsSetup: boolean;
  envLocked: boolean;
}

export function loadThemePreference(): 'light' | 'dark' {
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

async function parseError(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    return data.error || fallback;
  } catch {
    return fallback;
  }
}

export async function fetchPublicSiteConfig(): Promise<CreatorSiteConfig | null> {
  try {
    const res = await fetch('/api/site-config');
    if (!res.ok) return null;
    return (await res.json()) as CreatorSiteConfig;
  } catch {
    return null;
  }
}

export async function fetchAuthStatus(): Promise<AuthStatusResponse> {
  const res = await fetch('/api/auth/status');
  if (!res.ok) {
    throw new Error(await parseError(res, 'Could not check owner status.'));
  }
  return (await res.json()) as AuthStatusResponse;
}

export async function claimOwnerPassword(password: string): Promise<string> {
  const res = await fetch('/api/auth/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Could not set owner password.'));
  }
  const data = (await res.json()) as { token: string };
  return data.token;
}

export async function loginOwner(password: string): Promise<string> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Sign-in failed.'));
  }
  const data = (await res.json()) as { token: string };
  return data.token;
}

export async function changeOwnerPassword(
  currentPassword: string,
  newPassword: string,
  token: string
): Promise<string> {
  const res = await fetch('/api/auth/change-password', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Could not change owner password.'));
  }
  const data = (await res.json()) as { token: string };
  return data.token;
}

export async function revokeOtherOwnerSessions(token: string): Promise<string> {
  const res = await fetch('/api/auth/revoke-sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Could not revoke active sessions.'));
  }
  const data = (await res.json()) as { token: string };
  return data.token;
}

export async function saveSiteConfigRemote(
  config: CreatorSiteConfig,
  token: string
): Promise<CreatorSiteConfig> {
  const res = await fetch('/api/site-config', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(config),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Could not save changes.'));
  }
  return (await res.json()) as CreatorSiteConfig;
}

export async function resetSiteConfigRemote(token: string): Promise<CreatorSiteConfig> {
  const res = await fetch('/api/site-config/reset', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Could not reset site configuration.'));
  }
  return (await res.json()) as CreatorSiteConfig;
}

export async function uploadOwnerPhoto(dataUrl: string, token: string): Promise<string> {
  const res = await fetch('/api/upload-photo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ dataUrl }),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Photo upload failed.'));
  }
  const data = (await res.json()) as { url: string };
  return data.url;
}

export interface PublicInquiryPayload {
  kind: 'career' | 'brand';
  name: string;
  email: string;
  message: string;
  brandName?: string;
  subject?: string;
  phone?: string;
  company?: string;
  campaignType?: string;
}

export async function submitPublicInquiry(payload: PublicInquiryPayload): Promise<void> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Could not send your message.'));
  }
}

export async function fetchOwnerInquiries(token: string): Promise<InquirySubmission[]> {
  const res = await fetch('/api/inquiries', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  if (!res.ok) {
    throw new Error(await parseError(res, 'Could not load inbox messages.'));
  }
  const data = (await res.json()) as { inquiries: InquirySubmission[] };
  return data.inquiries;
}

/**
 * Compress an uploaded portrait image cleanly before uploading to /api/upload-photo.
 */
export function compressImageFile(file: File, maxDimension = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}
