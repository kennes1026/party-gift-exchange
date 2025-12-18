// File: src/types.ts

export interface Activity {
  id: string;
  theme: string;
  rollDuration: number; // 輪播秒數，預設 5
  maxRerollCount: number; // 每人重抽上限，預設 1
  createdAt: string;
  updatedAt: string;
}

export interface Participant {
  id: string;
  name: string;
  rerollCount: number; // 已使用的重抽次數
  order: number | null; // 抽獎順序，null 表示尚未安排
  hasDrawn: boolean; // 是否已完成抽獎
}

export interface Gift {
  id: string;
  code: string; // 禮物編號（必填、不可重複）
  name: string; // 禮物名稱（選填）
  imageUrl: string | null; // 禮物照片 URL（選填）
  isDrawn: boolean; // 是否已被抽走
}

export type DrawState = 'Idle' | 'Rolling' | 'Locked' | 'Completed';

export interface Result {
  id: string;
  participantId: string;
  participantName: string;
  giftId: string;
  giftCode: string;
  giftName: string;
  drawnAt: string;
}

export interface SoundSettings {
  bgmEnabled: boolean;
  bgmVolume: number;
  bgmUrl: string | null;
  rollingEnabled: boolean;
  rollingVolume: number;
  rollingUrl: string | null;
  resultEnabled: boolean;
  resultVolume: number;
  resultUrl: string | null;
  isMuted: boolean;
}

export interface AppState {
  // 活動設定
  activity: Activity;

  // 人員管理
  participants: Participant[];

  // 禮物管理
  gifts: Gift[];

  // 抽獎狀態
  drawState: DrawState;
  currentParticipantIndex: number; // 目前抽獎者的索引
  currentGift: Gift | null; // 目前輪播/鎖定的禮物

  // 抽獎結果
  results: Result[];

  // 音效設定
  soundSettings: SoundSettings;
}

export interface ParticipantCSV {
  name: string;
}

export interface GiftCSV {
  code: string;
  name?: string;
}

export interface ExportData {
  activity: Activity;
  participants: Participant[];
  gifts: Gift[];
  results: Result[];
  soundSettings: SoundSettings;
  exportedAt: string;
}
