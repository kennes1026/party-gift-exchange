// File: src/pages/ActivityPage.tsx

import React, { useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Button } from '../components';
import { downloadJSON, readFileAsText } from '../utils';
import type { ExportData } from '../types';

export const ActivityPage: React.FC = () => {
  const activity = useAppStore((state) => state.activity);
  const updateActivity = useAppStore((state) => state.updateActivity);
  const exportActivityData = useAppStore((state) => state.exportActivityData);
  const importActivityData = useAppStore((state) => state.importActivityData);
  const resetAll = useAppStore((state) => state.resetAll);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const data = exportActivityData();
    const filename = `派對抽獎_${activity.theme}_${new Date().toISOString().slice(0, 10)}.json`;
    downloadJSON(data, filename);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const content = await readFileAsText(file);
      const data: ExportData = JSON.parse(content);

      if (!data.activity || !data.participants || !data.gifts) {
        throw new Error('無效的備份檔案格式');
      }

      importActivityData(data);
      alert('匯入成功！');
    } catch (error) {
      alert('匯入失敗：' + (error as Error).message);
    }

    // 清空 input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleResetAll = () => {
    if (confirm('確定要重置所有資料嗎？此操作無法復原。')) {
      resetAll();
      alert('已重置所有資料');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-party-dark mb-6">活動設定</h2>

        {/* 派對主題 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            派對主題
          </label>
          <input
            type="text"
            value={activity.theme}
            onChange={(e) => updateActivity({ theme: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-party-primary focus:border-transparent"
            placeholder="例如：2024 聖誕派對"
          />
        </div>

        {/* 輪播秒數 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            禮物輪播時間（秒）
          </label>
          <input
            type="number"
            value={activity.rollDuration}
            onChange={(e) =>
              updateActivity({ rollDuration: Math.max(1, parseInt(e.target.value) || 5) })
            }
            min={1}
            max={30}
            className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-party-primary focus:border-transparent"
          />
          <p className="text-sm text-gray-500 mt-1">
            建議值：3-10 秒，目前設定 {activity.rollDuration} 秒
          </p>
        </div>

        {/* 每人重抽上限 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            每人重抽上限（次）
          </label>
          <input
            type="number"
            value={activity.maxRerollCount}
            onChange={(e) =>
              updateActivity({ maxRerollCount: Math.max(0, parseInt(e.target.value) || 1) })
            }
            min={0}
            max={5}
            className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-party-primary focus:border-transparent"
          />
          <p className="text-sm text-gray-500 mt-1">
            設為 0 表示不允許重抽
          </p>
        </div>
      </div>

      {/* 備份與還原 */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-party-dark mb-4">備份與還原</h3>

        <div className="flex flex-wrap gap-4">
          <Button variant="secondary" onClick={handleExport}>
            匯出活動備份
          </Button>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
              id="import-file"
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              匯入活動備份
            </Button>
          </div>

          <Button variant="danger" onClick={handleResetAll}>
            重置所有資料
          </Button>
        </div>

        <p className="text-sm text-gray-500 mt-4">
          匯出的 JSON 檔案包含所有活動資料、人員、禮物和抽獎結果。
        </p>
      </div>

      {/* 快速開始提示 */}
      <div className="bg-party-accent/20 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-party-dark mb-2">快速開始</h3>
        <ol className="list-decimal list-inside space-y-2 text-gray-700">
          <li>在此頁設定派對主題和輪播秒數</li>
          <li>前往「人員管理」頁面新增參與者</li>
          <li>前往「禮物管理」頁面新增禮物</li>
          <li>在「人員管理」頁面點擊「安排抽獎順序」</li>
          <li>前往「抽獎」頁面開始抽獎！</li>
        </ol>
      </div>
    </div>
  );
};

export default ActivityPage;
