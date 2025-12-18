// File: src/sound/SoundManager.ts

export type SoundType = 'bgm' | 'rolling' | 'result';

interface SoundInstance {
  audio: HTMLAudioElement;
  isPlaying: boolean;
}

class SoundManager {
  private sounds: Map<SoundType, SoundInstance> = new Map();
  private isMuted: boolean = false;
  private volumes: Map<SoundType, number> = new Map([
    ['bgm', 0.5],
    ['rolling', 0.7],
    ['result', 0.8],
  ]);

  // 內建音效 URL（使用 data URI 或外部 CDN）
  private builtInSounds: Record<SoundType, string> = {
    bgm: '',
    rolling: '',
    result: '',
  };

  constructor() {
    // 初始化音效實例
    (['bgm', 'rolling', 'result'] as SoundType[]).forEach((type) => {
      const audio = new Audio();
      audio.preload = 'auto';
      if (type === 'bgm') {
        audio.loop = true;
      }
      this.sounds.set(type, { audio, isPlaying: false });
    });
  }

  setSource(type: SoundType, url: string | null): void {
    const instance = this.sounds.get(type);
    if (instance) {
      instance.audio.src = url || this.builtInSounds[type] || '';
      instance.audio.load();
    }
  }

  setVolume(type: SoundType, volume: number): void {
    this.volumes.set(type, volume);
    const instance = this.sounds.get(type);
    if (instance) {
      instance.audio.volume = this.isMuted ? 0 : volume;
    }
  }

  setMuted(muted: boolean): void {
    this.isMuted = muted;
    this.sounds.forEach((instance, type) => {
      instance.audio.volume = muted ? 0 : (this.volumes.get(type) ?? 0.5);
    });
  }

  async play(type: SoundType): Promise<void> {
    const instance = this.sounds.get(type);
    if (!instance || !instance.audio.src) return;

    try {
      instance.audio.currentTime = 0;
      instance.audio.volume = this.isMuted ? 0 : (this.volumes.get(type) ?? 0.5);
      await instance.audio.play();
      instance.isPlaying = true;
    } catch (error) {
      console.warn(`無法播放音效 ${type}:`, error);
    }
  }

  stop(type: SoundType): void {
    const instance = this.sounds.get(type);
    if (instance) {
      instance.audio.pause();
      instance.audio.currentTime = 0;
      instance.isPlaying = false;
    }
  }

  stopAll(): void {
    this.sounds.forEach((instance) => {
      instance.audio.pause();
      instance.audio.currentTime = 0;
      instance.isPlaying = false;
    });
  }

  pause(type: SoundType): void {
    const instance = this.sounds.get(type);
    if (instance) {
      instance.audio.pause();
      instance.isPlaying = false;
    }
  }

  resume(type: SoundType): void {
    const instance = this.sounds.get(type);
    if (instance && instance.audio.src) {
      instance.audio.volume = this.isMuted ? 0 : (this.volumes.get(type) ?? 0.5);
      instance.audio.play().catch(console.warn);
      instance.isPlaying = true;
    }
  }

  isPlaying(type: SoundType): boolean {
    return this.sounds.get(type)?.isPlaying ?? false;
  }

  // 測試播放（播放 2 秒後自動停止）
  async testPlay(type: SoundType): Promise<void> {
    await this.play(type);
    setTimeout(() => {
      if (type !== 'bgm') {
        this.stop(type);
      }
    }, 2000);
  }

  // 載入自訂音效檔案
  loadCustomSound(type: SoundType, file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        this.setSource(type, dataUrl);
        resolve(dataUrl);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // 清理資源
  destroy(): void {
    this.stopAll();
    this.sounds.clear();
  }
}

// 單例模式
export const soundManager = new SoundManager();

export default SoundManager;
