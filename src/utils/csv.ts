// File: src/utils/csv.ts

import type { ParticipantCSV, GiftCSV, Result } from '../types';

export function parseParticipantsCSV(content: string): ParticipantCSV[] {
  const lines = content.trim().split('\n');
  if (lines.length < 2) return [];

  const result: ParticipantCSV[] = [];

  // 跳過標題行
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line) {
      // 處理可能有引號的情況
      const name = line.replace(/^["']|["']$/g, '').trim();
      if (name) {
        result.push({ name });
      }
    }
  }

  return result;
}

export function parseGiftsCSV(content: string): GiftCSV[] {
  const lines = content.trim().split('\n');
  if (lines.length < 2) return [];

  const result: GiftCSV[] = [];

  // 跳過標題行
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line) {
      // 簡單的 CSV 解析（支援逗號分隔）
      const parts = line.split(',');
      const code = parts[0]?.replace(/^["']|["']$/g, '').trim();
      const name = parts.slice(1).join(',').replace(/^["']|["']$/g, '').trim();

      if (code) {
        result.push({ code, name: name || undefined });
      }
    }
  }

  return result;
}

export function exportResultsToCSV(results: Result[]): string {
  const header = '順序,人員,禮物編號,禮物名稱,抽獎時間';
  const rows = results.map((r, index) =>
    `${index + 1},${r.participantName},${r.giftCode},${r.giftName},${r.drawnAt}`
  );
  return [header, ...rows].join('\n');
}

export function downloadCSV(content: string, filename: string): void {
  const BOM = '\uFEFF'; // UTF-8 BOM for Excel compatibility
  const blob = new Blob([BOM + content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadJSON(data: unknown, filename: string): void {
  const content = JSON.stringify(data, null, 2);
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
