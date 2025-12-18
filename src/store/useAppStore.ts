// File: src/store/useAppStore.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type {
  Activity,
  Participant,
  Gift,
  DrawState,
  Result,
  SoundSettings,
  AppState,
  ExportData,
} from '../types';

const createDefaultActivity = (): Activity => ({
  id: uuidv4(),
  theme: '派對交換禮物',
  rollDuration: 5,
  maxRerollCount: 1,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

const defaultSoundSettings: SoundSettings = {
  bgmEnabled: true,
  bgmVolume: 0.5,
  bgmUrl: null,
  rollingEnabled: true,
  rollingVolume: 0.7,
  rollingUrl: null,
  resultEnabled: true,
  resultVolume: 0.8,
  resultUrl: null,
  isMuted: false,
};

interface AppActions {
  // 活動設定
  updateActivity: (updates: Partial<Activity>) => void;
  exportActivityData: () => ExportData;
  importActivityData: (data: ExportData) => void;

  // 人員管理
  addParticipant: (name: string) => void;
  addParticipantsBatch: (names: string[]) => void;
  updateParticipant: (id: string, updates: Partial<Participant>) => void;
  deleteParticipant: (id: string) => void;
  removeDuplicateParticipants: () => number;
  arrangeDrawOrder: () => void;
  clearParticipants: () => void;

  // 禮物管理
  addGift: (code: string, name?: string, imageUrl?: string | null) => boolean;
  updateGift: (id: string, updates: Partial<Gift>) => void;
  deleteGift: (id: string) => void;
  clearGifts: () => void;

  // 抽獎操作
  startRolling: () => void;
  stopRolling: (gift: Gift) => void;
  reroll: () => boolean;
  confirmAndNext: () => void;
  resetDraw: () => void;
  setCurrentGift: (gift: Gift | null) => void;
  setDrawState: (state: DrawState) => void;

  // 音效設定
  updateSoundSettings: (updates: Partial<SoundSettings>) => void;

  // 重置全部
  resetAll: () => void;
}

type AppStore = AppState & AppActions;

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // 初始狀態
      activity: createDefaultActivity(),
      participants: [],
      gifts: [],
      drawState: 'Idle',
      currentParticipantIndex: 0,
      currentGift: null,
      results: [],
      soundSettings: defaultSoundSettings,

      // 活動設定
      updateActivity: (updates) =>
        set((state) => ({
          activity: {
            ...state.activity,
            ...updates,
            updatedAt: new Date().toISOString(),
          },
        })),

      exportActivityData: () => {
        const state = get();
        return {
          activity: state.activity,
          participants: state.participants,
          gifts: state.gifts,
          results: state.results,
          soundSettings: state.soundSettings,
          exportedAt: new Date().toISOString(),
        };
      },

      importActivityData: (data) =>
        set({
          activity: data.activity,
          participants: data.participants,
          gifts: data.gifts,
          results: data.results,
          soundSettings: data.soundSettings,
          drawState: 'Idle',
          currentParticipantIndex: 0,
          currentGift: null,
        }),

      // 人員管理
      addParticipant: (name) =>
        set((state) => ({
          participants: [
            ...state.participants,
            {
              id: uuidv4(),
              name: name.trim(),
              rerollCount: 0,
              order: null,
              hasDrawn: false,
            },
          ],
        })),

      addParticipantsBatch: (names) =>
        set((state) => ({
          participants: [
            ...state.participants,
            ...names
              .filter((n) => n.trim())
              .map((name) => ({
                id: uuidv4(),
                name: name.trim(),
                rerollCount: 0,
                order: null,
                hasDrawn: false,
              })),
          ],
        })),

      updateParticipant: (id, updates) =>
        set((state) => ({
          participants: state.participants.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        })),

      deleteParticipant: (id) =>
        set((state) => ({
          participants: state.participants.filter((p) => p.id !== id),
        })),

      removeDuplicateParticipants: () => {
        const state = get();
        const seen = new Set<string>();
        const unique: Participant[] = [];
        let removed = 0;

        for (const p of state.participants) {
          if (!seen.has(p.name)) {
            seen.add(p.name);
            unique.push(p);
          } else {
            removed++;
          }
        }

        set({ participants: unique });
        return removed;
      },

      arrangeDrawOrder: () =>
        set((state) => {
          // Fisher-Yates 洗牌演算法
          const shuffled = [...state.participants];
          for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          }

          return {
            participants: shuffled.map((p, index) => ({
              ...p,
              order: index + 1,
              hasDrawn: false,
              rerollCount: 0,
            })),
            currentParticipantIndex: 0,
            drawState: 'Idle',
            currentGift: null,
          };
        }),

      clearParticipants: () =>
        set({
          participants: [],
          results: [],
          currentParticipantIndex: 0,
          drawState: 'Idle',
          currentGift: null,
        }),

      // 禮物管理
      addGift: (code, name = '', imageUrl = null) => {
        const state = get();
        const codeExists = state.gifts.some((g) => g.code === code);
        if (codeExists) {
          return false;
        }

        set((state) => ({
          gifts: [
            ...state.gifts,
            {
              id: uuidv4(),
              code,
              name: name || '',
              imageUrl: imageUrl || null,
              isDrawn: false,
            },
          ],
        }));
        return true;
      },

      updateGift: (id, updates) =>
        set((state) => ({
          gifts: state.gifts.map((g) => (g.id === id ? { ...g, ...updates } : g)),
        })),

      deleteGift: (id) =>
        set((state) => ({
          gifts: state.gifts.filter((g) => g.id !== id),
        })),

      clearGifts: () =>
        set({
          gifts: [],
          results: [],
          drawState: 'Idle',
          currentGift: null,
        }),

      // 抽獎操作
      startRolling: () => set({ drawState: 'Rolling' }),

      stopRolling: (gift) =>
        set({
          drawState: 'Locked',
          currentGift: gift,
        }),

      reroll: () => {
        const state = get();
        const orderedParticipants = [...state.participants]
          .filter((p) => p.order !== null)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

        const currentParticipant = orderedParticipants.find(
          (p) => !p.hasDrawn
        );

        if (!currentParticipant) return false;

        if (currentParticipant.rerollCount >= state.activity.maxRerollCount) {
          return false;
        }

        // 策略 A：放回禮物池（不做任何改變，禮物本來就還沒被標記為已抽走）
        set((state) => ({
          participants: state.participants.map((p) =>
            p.id === currentParticipant.id
              ? { ...p, rerollCount: p.rerollCount + 1 }
              : p
          ),
          drawState: 'Idle',
          currentGift: null,
        }));

        return true;
      },

      confirmAndNext: () =>
        set((state) => {
          const orderedParticipants = [...state.participants]
            .filter((p) => p.order !== null)
            .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

          const currentParticipant = orderedParticipants.find(
            (p) => !p.hasDrawn
          );

          if (!currentParticipant || !state.currentGift) {
            return state;
          }

          const newResult: Result = {
            id: uuidv4(),
            participantId: currentParticipant.id,
            participantName: currentParticipant.name,
            giftId: state.currentGift.id,
            giftCode: state.currentGift.code,
            giftName: state.currentGift.name,
            drawnAt: new Date().toISOString(),
          };

          // 更新參與者與禮物狀態
          const updatedParticipants = state.participants.map((p) =>
            p.id === currentParticipant.id ? { ...p, hasDrawn: true } : p
          );

          const updatedGifts = state.gifts.map((g) =>
            g.id === state.currentGift!.id ? { ...g, isDrawn: true } : g
          );

          // 檢查是否還有待抽的人和禮物
          const remainingParticipants = updatedParticipants.filter(
            (p) => p.order !== null && !p.hasDrawn
          );
          const remainingGifts = updatedGifts.filter((g) => !g.isDrawn);

          const isCompleted =
            remainingParticipants.length === 0 || remainingGifts.length === 0;

          return {
            participants: updatedParticipants,
            gifts: updatedGifts,
            results: [...state.results, newResult],
            drawState: isCompleted ? 'Completed' : 'Idle',
            currentGift: null,
          };
        }),

      resetDraw: () =>
        set((state) => {
          // 重置抽獎：洗牌順序、復原禮物池、清空結果
          const shuffled = [...state.participants];
          for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          }

          return {
            participants: shuffled.map((p, index) => ({
              ...p,
              order: index + 1,
              hasDrawn: false,
              rerollCount: 0,
            })),
            gifts: state.gifts.map((g) => ({ ...g, isDrawn: false })),
            results: [],
            drawState: 'Idle',
            currentParticipantIndex: 0,
            currentGift: null,
          };
        }),

      setCurrentGift: (gift) => set({ currentGift: gift }),

      setDrawState: (state) => set({ drawState: state }),

      // 音效設定
      updateSoundSettings: (updates) =>
        set((state) => ({
          soundSettings: { ...state.soundSettings, ...updates },
        })),

      // 重置全部
      resetAll: () =>
        set({
          activity: createDefaultActivity(),
          participants: [],
          gifts: [],
          drawState: 'Idle',
          currentParticipantIndex: 0,
          currentGift: null,
          results: [],
          soundSettings: defaultSoundSettings,
        }),
    }),
    {
      name: 'party-gift-exchange-storage',
    }
  )
);

// 選擇器
export const selectOrderedParticipants = (state: AppState) =>
  [...state.participants]
    .filter((p) => p.order !== null)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

export const selectCurrentParticipant = (state: AppState) => {
  const ordered = selectOrderedParticipants(state);
  return ordered.find((p) => !p.hasDrawn) ?? null;
};

export const selectRemainingParticipants = (state: AppState) =>
  state.participants.filter((p) => p.order !== null && !p.hasDrawn);

export const selectRemainingGifts = (state: AppState) =>
  state.gifts.filter((g) => !g.isDrawn);

export const selectCompletedParticipants = (state: AppState) =>
  state.participants.filter((p) => p.order !== null && p.hasDrawn);
