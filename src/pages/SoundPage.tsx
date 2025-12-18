// File: src/pages/SoundPage.tsx

import React, { useRef, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Button } from '../components';
import { soundManager, SoundType } from '../sound/SoundManager';

interface SoundConfigProps {
  title: string;
  type: SoundType;
  enabled: boolean;
  volume: number;
  url: string | null;
  onEnabledChange: (enabled: boolean) => void;
  onVolumeChange: (volume: number) => void;
  onUrlChange: (url: string | null) => void;
  loop?: boolean;
}

const SoundConfig: React.FC<SoundConfigProps> = ({
  title,
  type,
  enabled,
  volume,
  url,
  onEnabledChange,
  onVolumeChange,
  onUrlChange,
  loop = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isMuted = useAppStore((state) => state.soundSettings.isMuted);

  useEffect(() => {
    soundManager.setVolume(type, volume);
  }, [type, volume]);

  useEffect(() => {
    if (url) {
      soundManager.setSource(type, url);
    }
  }, [type, url]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const dataUrl = await soundManager.loadCustomSound(type, file);
      onUrlChange(dataUrl);
    } catch (error) {
      alert('載入音效檔案失敗');
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleTestPlay = () => {
    if (!url) {
      alert('請先上傳音效檔案');
      return;
    }
    soundManager.testPlay(type);
  };

  const handleRemove = () => {
    onUrlChange(null);
    soundManager.stop(type);
    soundManager.setSource(type, '');
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-party-dark">{title}</h3>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => onEnabledChange(e.target.checked)}
            className="w-5 h-5 rounded border-gray-300 text-party-primary focus:ring-party-primary"
          />
          <span className="text-sm text-gray-600">啟用</span>
        </label>
      </div>

      {/* 音量控制 */}
      <div className="mb-4">
        <label className="block text-sm text-gray-600 mb-2">
          音量：{Math.round(volume * 100)}%
        </label>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
          disabled={!enabled || isMuted}
        />
      </div>

      {/* 檔案上傳 */}
      <div className="mb-4">
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileUpload}
          className="hidden"
        />
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            上傳音效
          </Button>
          {url && (
            <>
              <Button variant="secondary" size="sm" onClick={handleTestPlay}>
                測試播放
              </Button>
              <Button variant="danger" size="sm" onClick={handleRemove}>
                移除
              </Button>
            </>
          )}
        </div>
      </div>

      {/* 狀態顯示 */}
      <div className="text-sm text-gray-500">
        {url ? (
          <span className="text-green-600">已設定自訂音效</span>
        ) : (
          <span>尚未設定音效</span>
        )}
        {loop && <span className="ml-2">(循環播放)</span>}
      </div>
    </div>
  );
};

export const SoundPage: React.FC = () => {
  const soundSettings = useAppStore((state) => state.soundSettings);
  const updateSoundSettings = useAppStore((state) => state.updateSoundSettings);

  useEffect(() => {
    soundManager.setMuted(soundSettings.isMuted);
  }, [soundSettings.isMuted]);

  const handleToggleMute = () => {
    updateSoundSettings({ isMuted: !soundSettings.isMuted });
  };

  const handleStopAll = () => {
    soundManager.stopAll();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* 全域控制 */}
      <div className="bg-party-dark text-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">音效設定</h2>
          <div className="flex gap-4">
            <Button
              variant={soundSettings.isMuted ? 'danger' : 'secondary'}
              onClick={handleToggleMute}
            >
              {soundSettings.isMuted ? '🔇 已靜音' : '🔊 音效開啟'}
            </Button>
            <Button variant="outline" onClick={handleStopAll}>
              停止所有音效
            </Button>
          </div>
        </div>
      </div>

      {/* 背景音樂 */}
      <SoundConfig
        title="🎵 背景音樂"
        type="bgm"
        enabled={soundSettings.bgmEnabled}
        volume={soundSettings.bgmVolume}
        url={soundSettings.bgmUrl}
        onEnabledChange={(enabled) => updateSoundSettings({ bgmEnabled: enabled })}
        onVolumeChange={(volume) => updateSoundSettings({ bgmVolume: volume })}
        onUrlChange={(url) => updateSoundSettings({ bgmUrl: url })}
        loop
      />

      {/* 抽獎中音效 */}
      <SoundConfig
        title="🎰 抽獎中音效"
        type="rolling"
        enabled={soundSettings.rollingEnabled}
        volume={soundSettings.rollingVolume}
        url={soundSettings.rollingUrl}
        onEnabledChange={(enabled) =>
          updateSoundSettings({ rollingEnabled: enabled })
        }
        onVolumeChange={(volume) => updateSoundSettings({ rollingVolume: volume })}
        onUrlChange={(url) => updateSoundSettings({ rollingUrl: url })}
      />

      {/* 抽中音效 */}
      <SoundConfig
        title="🎉 抽中音效"
        type="result"
        enabled={soundSettings.resultEnabled}
        volume={soundSettings.resultVolume}
        url={soundSettings.resultUrl}
        onEnabledChange={(enabled) =>
          updateSoundSettings({ resultEnabled: enabled })
        }
        onVolumeChange={(volume) => updateSoundSettings({ resultVolume: volume })}
        onUrlChange={(url) => updateSoundSettings({ resultUrl: url })}
      />

      {/* 使用說明 */}
      <div className="bg-party-accent/20 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-party-dark mb-3">使用說明</h3>
        <ul className="space-y-2 text-gray-700 text-sm">
          <li>• 背景音樂：派對進行時的背景音樂（循環播放）</li>
          <li>• 抽獎中音效：按下「開始抽獎」後播放的緊張音效</li>
          <li>• 抽中音效：確定抽中禮物時的慶祝音效</li>
          <li>• 支援 MP3、WAV、OGG 等常見音效格式</li>
          <li>• 音效檔案會儲存在瀏覽器中，重新整理後仍然保留</li>
          <li>• 靜音按鈕可以快速切換全部音效的開關</li>
        </ul>
      </div>
    </div>
  );
};

export default SoundPage;
