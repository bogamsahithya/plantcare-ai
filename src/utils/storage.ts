import type { DetectionRecord } from '../types/plant';
import { SAMPLE_DETECTION_RECORDS } from '../data/samples';

const STORAGE_KEY = 'plantcare_ai_history_v1';
const MAX_HISTORY_ITEMS = 40;

export function loadHistoryRecords(): DetectionRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return SAMPLE_DETECTION_RECORDS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return SAMPLE_DETECTION_RECORDS;
    }
    return parsed as DetectionRecord[];
  } catch {
    return SAMPLE_DETECTION_RECORDS;
  }
}

export function saveHistoryRecords(records: DetectionRecord[]): void {
  try {
    const trimmed = records.slice(0, MAX_HISTORY_ITEMS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // If localStorage quota is hit by large images, drop oldest records gracefully
    try {
      const fallback = records.slice(0, 12);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
    } catch {
      // Ignore silently so UI remains responsive
    }
  }
}

export function resetSampleRecords(): DetectionRecord[] {
  saveHistoryRecords(SAMPLE_DETECTION_RECORDS);
  return SAMPLE_DETECTION_RECORDS;
}

/**
 * Generates a compact JPEG thumbnail data URL suitable for localStorage history
 * without keeping multi-megabyte uploads in browser storage.
 */
export async function createThumbnailDataUrl(fileDataUrl: string, maxDim = 480): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(fileDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      } catch {
        resolve(fileDataUrl);
      }
    };
    img.onerror = () => resolve(fileDataUrl);
    img.src = fileDataUrl;
  });
}

export function formatReportDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Unknown date';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
