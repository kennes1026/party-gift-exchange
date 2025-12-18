// File: src/components/DrawOrderPanel.tsx

import React from 'react';
import { useAppStore, selectOrderedParticipants } from '../store/useAppStore';

interface DrawOrderPanelProps {
  compact?: boolean;
}

export const DrawOrderPanel: React.FC<DrawOrderPanelProps> = ({ compact = false }) => {
  const participants = useAppStore(selectOrderedParticipants);
  const results = useAppStore((state) => state.results);

  const pending = participants.filter((p) => !p.hasDrawn);
  const completed = participants.filter((p) => p.hasDrawn);

  if (participants.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow p-4 ${compact ? '' : 'sticky top-20'}`}>
        <h3 className="text-lg font-semibold text-party-dark mb-2">抽獎順序</h3>
        <p className="text-gray-500 text-sm">尚未安排抽獎順序</p>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow p-4 ${compact ? '' : 'sticky top-20'}`}>
      <h3 className="text-lg font-semibold text-party-dark mb-4">抽獎順序</h3>

      {/* 待抽 */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-gray-600 mb-2">
          待抽 ({pending.length})
        </h4>
        <div className={`space-y-1 ${compact ? 'max-h-32' : 'max-h-48'} overflow-y-auto`}>
          {pending.length === 0 ? (
            <p className="text-gray-400 text-sm">全部抽完了！</p>
          ) : (
            pending.map((p, index) => (
              <div
                key={p.id}
                className={`flex items-center gap-2 p-2 rounded ${
                  index === 0
                    ? 'bg-party-primary/20 border-l-4 border-party-primary'
                    : 'bg-gray-50'
                }`}
              >
                <span className="text-xs text-gray-500 w-6">#{p.order}</span>
                <span className={`text-sm ${index === 0 ? 'font-bold text-party-dark' : 'text-gray-700'}`}>
                  {p.name}
                </span>
                {index === 0 && (
                  <span className="ml-auto text-xs bg-party-primary text-white px-2 py-0.5 rounded">
                    目前
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      {/* 已抽 */}
      <div>
        <h4 className="text-sm font-medium text-gray-600 mb-2">
          已抽 ({completed.length})
        </h4>
        <div className={`space-y-1 ${compact ? 'max-h-32' : 'max-h-48'} overflow-y-auto`}>
          {completed.length === 0 ? (
            <p className="text-gray-400 text-sm">尚無人完成抽獎</p>
          ) : (
            completed.map((p) => {
              const result = results.find((r) => r.participantId === p.id);
              return (
                <div
                  key={p.id}
                  className="flex items-center gap-2 p-2 rounded bg-party-secondary/10"
                >
                  <span className="text-xs text-gray-500 w-6">#{p.order}</span>
                  <span className="text-sm text-gray-600">{p.name}</span>
                  {result && (
                    <span className="ml-auto text-xs text-party-secondary">
                      {result.giftCode}
                    </span>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default DrawOrderPanel;
