// File: src/pages/ResultsPage.tsx

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Button } from '../components';
import { exportResultsToCSV, downloadCSV } from '../utils';

export const ResultsPage: React.FC = () => {
  const navigate = useNavigate();

  const results = useAppStore((state) => state.results);
  const activity = useAppStore((state) => state.activity);
  const resetDraw = useAppStore((state) => state.resetDraw);

  const handleExportCSV = () => {
    if (results.length === 0) {
      alert('尚無抽獎結果');
      return;
    }

    const csv = exportResultsToCSV(results);
    const filename = `抽獎結果_${activity.theme}_${new Date().toISOString().slice(0, 10)}.csv`;
    downloadCSV(csv, filename);
  };

  const handleRestart = () => {
    if (confirm('確定要重新開始嗎？所有結果將被清空。')) {
      resetDraw();
      navigate('/draw');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* 標題區 */}
      <div className="bg-white rounded-lg shadow-md p-6 text-center">
        <h2 className="text-2xl font-bold text-party-dark mb-2">
          {activity.theme} - 抽獎結果
        </h2>
        <p className="text-gray-500">
          共 {results.length} 位參與者完成抽獎
        </p>
      </div>

      {/* 結果列表 */}
      {results.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <div className="text-6xl mb-4">📋</div>
          <p className="text-gray-500 mb-4">尚無抽獎結果</p>
          <Button onClick={() => navigate('/draw')}>前往抽獎</Button>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-party-dark text-white">
              <tr>
                <th className="px-4 py-3 text-left">順序</th>
                <th className="px-4 py-3 text-left">人員</th>
                <th className="px-4 py-3 text-left">禮物編號</th>
                <th className="px-4 py-3 text-left">禮物名稱</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result, index) => (
                <tr
                  key={result.id}
                  className={`
                    border-b border-gray-100
                    ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                    hover:bg-party-accent/10 transition-colors
                  `}
                >
                  <td className="px-4 py-3 text-gray-500">{index + 1}</td>
                  <td className="px-4 py-3 font-medium text-party-dark">
                    {result.participantName}
                  </td>
                  <td className="px-4 py-3 text-party-primary font-mono">
                    {result.giftCode}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {result.giftName || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 操作按鈕 */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex flex-wrap justify-center gap-4">
          <Button onClick={handleExportCSV} disabled={results.length === 0}>
            匯出 CSV
          </Button>
          <Button variant="secondary" onClick={() => navigate('/draw')}>
            返回抽獎
          </Button>
          <Button variant="danger" onClick={handleRestart}>
            重新開始 Demo
          </Button>
        </div>
      </div>

      {/* 結果視覺化 */}
      {results.length > 0 && (
        <div className="bg-gradient-to-br from-party-primary/10 to-party-secondary/10 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-party-dark mb-4 text-center">
            抽獎結果一覽
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((result, index) => (
              <div
                key={result.id}
                className="bg-white rounded-lg p-4 shadow flex items-center gap-3"
              >
                <div className="text-2xl">🎁</div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-party-dark truncate">
                    {result.participantName}
                  </p>
                  <p className="text-sm text-party-secondary truncate">
                    {result.giftCode}
                    {result.giftName && ` - ${result.giftName}`}
                  </p>
                </div>
                <div className="text-xs text-gray-400">#{index + 1}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultsPage;
