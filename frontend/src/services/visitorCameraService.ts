/**
 * Isolated Demo Visitor Image Storage Service
 *
 * Keeps image binary/data-URL storage decoupled from visitor metadata records
 * so a future backend integration can swap this adapter for pre-signed S3/object
 * storage uploads without refactoring visitor workflows.
 *
 * PRIVACY & DEMO NOTICE:
 * - Images are stored locally in browser localStorage for demonstration only.
 * - Not a production retention or biometric/facial recognition system.
 */

const PHOTO_STORAGE_KEY = 'rw_visitor_photos_demo_store';

export interface StoredPhotoRecord {
  id: string;
  dataUrl: string;
  capturedAt: string;
  source: 'CAMERA' | 'UPLOAD' | 'DEMO_SAMPLE';
  mimeType: string;
}

function makeAvatarSvgDataUrl(initials: string, bgHex: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgHex}" />
        <stop offset="100%" stop-color="#0f172a" />
      </linearGradient>
    </defs>
    <rect width="240" height="240" fill="url(#g)" />
    <circle cx="120" cy="92" r="40" fill="rgba(255,255,255,0.22)" />
    <path d="M52 215 C52 162, 188 162, 188 215" fill="rgba(255,255,255,0.22)" />
    <text x="120" y="104" font-family="system-ui, -apple-system, sans-serif" font-size="30" font-weight="700" fill="#ffffff" text-anchor="middle">${initials}</text>
    <rect x="14" y="14" width="96" height="22" rx="6" fill="rgba(0,0,0,0.45)" />
    <text x="62" y="29" font-family="monospace" font-size="10" font-weight="700" fill="#34d399" text-anchor="middle">GATE PHOTO</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const DEFAULT_SAMPLE_PHOTOS: Record<string, StoredPhotoRecord> = {
  'photo-v001': {
    id: 'photo-v001',
    dataUrl: makeAvatarSvgDataUrl('AK', '#059669'),
    capturedAt: new Date().toISOString(),
    source: 'DEMO_SAMPLE',
    mimeType: 'image/svg+xml',
  },
  'photo-v002': {
    id: 'photo-v002',
    dataUrl: makeAvatarSvgDataUrl('PS', '#2563eb'),
    capturedAt: new Date().toISOString(),
    source: 'DEMO_SAMPLE',
    mimeType: 'image/svg+xml',
  },
  'photo-v003': {
    id: 'photo-v003',
    dataUrl: makeAvatarSvgDataUrl('NV', '#d97706'),
    capturedAt: new Date().toISOString(),
    source: 'DEMO_SAMPLE',
    mimeType: 'image/svg+xml',
  },
  'photo-v007': {
    id: 'photo-v007',
    dataUrl: makeAvatarSvgDataUrl('VS', '#4f46e5'),
    capturedAt: new Date().toISOString(),
    source: 'DEMO_SAMPLE',
    mimeType: 'image/svg+xml',
  },
  'photo-dh01': {
    id: 'photo-dh01',
    dataUrl: makeAvatarSvgDataUrl('SB', '#0d9488'),
    capturedAt: new Date().toISOString(),
    source: 'DEMO_SAMPLE',
    mimeType: 'image/svg+xml',
  },
  'photo-dh02': {
    id: 'photo-dh02',
    dataUrl: makeAvatarSvgDataUrl('RP', '#0284c7'),
    capturedAt: new Date().toISOString(),
    source: 'DEMO_SAMPLE',
    mimeType: 'image/svg+xml',
  },
};

function loadPhotoStore(): Record<string, StoredPhotoRecord> {
  try {
    const raw = localStorage.getItem(PHOTO_STORAGE_KEY);
    if (raw) {
      return { ...DEFAULT_SAMPLE_PHOTOS, ...JSON.parse(raw) };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_SAMPLE_PHOTOS };
}

function savePhotoStore(store: Record<string, StoredPhotoRecord>): void {
  try {
    // Keep only non-default photos or all if small; trim oldest user-captured photos if quota exceeded
    const userOnly: Record<string, StoredPhotoRecord> = {};
    for (const [k, v] of Object.entries(store)) {
      if (v.source !== 'DEMO_SAMPLE') {
        userOnly[k] = v;
      }
    }
    localStorage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(userOnly));
  } catch {
    // If localStorage quota is full, prune oldest captured photos and retry
    try {
      const entries = Object.entries(store)
        .filter(([, v]) => v.source !== 'DEMO_SAMPLE')
        .sort((a, b) => new Date(b[1].capturedAt).getTime() - new Date(a[1].capturedAt).getTime())
        .slice(0, 12);
      localStorage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(Object.fromEntries(entries)));
    } catch {
      // ignore storage quota errors gracefully
    }
  }
}

export const visitorCameraService = {
  isDemoStorage: true,

  savePhoto(dataUrl: string, source: 'CAMERA' | 'UPLOAD' = 'CAMERA'): StoredPhotoRecord {
    const store = loadPhotoStore();
    const id = `photo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const record: StoredPhotoRecord = {
      id,
      dataUrl,
      capturedAt: new Date().toISOString(),
      source,
      mimeType: dataUrl.startsWith('data:image/png') ? 'image/png' : 'image/jpeg',
    };
    store[id] = record;
    savePhotoStore(store);
    return record;
  },

  getPhoto(photoId?: string | null): StoredPhotoRecord | null {
    if (!photoId) return null;
    const store = loadPhotoStore();
    return store[photoId] || null;
  },

  getPhotoDataUrl(photoId?: string | null): string | null {
    return this.getPhoto(photoId)?.dataUrl || null;
  },

  deletePhoto(photoId: string): void {
    const store = loadPhotoStore();
    if (store[photoId] && store[photoId].source !== 'DEMO_SAMPLE') {
      delete store[photoId];
      savePhotoStore(store);
    }
  },

  resetPhotos(): void {
    localStorage.removeItem(PHOTO_STORAGE_KEY);
  },
};
