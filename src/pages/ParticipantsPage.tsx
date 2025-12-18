// File: src/pages/ParticipantsPage.tsx

import React, { useState, useRef } from 'react';
import { useAppStore, selectOrderedParticipants } from '../store/useAppStore';
import { Button, Modal, DrawOrderPanel } from '../components';
import { parseParticipantsCSV, readFileAsText } from '../utils';

export const ParticipantsPage: React.FC = () => {
  const participants = useAppStore((state) => state.participants);
  const orderedParticipants = useAppStore(selectOrderedParticipants);
  const addParticipant = useAppStore((state) => state.addParticipant);
  const addParticipantsBatch = useAppStore((state) => state.addParticipantsBatch);
  const updateParticipant = useAppStore((state) => state.updateParticipant);
  const deleteParticipant = useAppStore((state) => state.deleteParticipant);
  const removeDuplicateParticipants = useAppStore((state) => state.removeDuplicateParticipants);
  const arrangeDrawOrder = useAppStore((state) => state.arrangeDrawOrder);
  const clearParticipants = useAppStore((state) => state.clearParticipants);

  const [newName, setNewName] = useState('');
  const [batchText, setBatchText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [showBatchModal, setShowBatchModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddParticipant = () => {
    if (!newName.trim()) {
      alert('請輸入姓名');
      return;
    }
    addParticipant(newName);
    setNewName('');
  };

  const handleBatchAdd = () => {
    const names = batchText.split('\n').filter((n) => n.trim());
    if (names.length === 0) {
      alert('請輸入至少一個姓名');
      return;
    }
    addParticipantsBatch(names);
    setBatchText('');
    setShowBatchModal(false);
    alert(`已新增 ${names.length} 位參與者`);
  };

  const handleImportCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const content = await readFileAsText(file);
      const data = parseParticipantsCSV(content);

      if (data.length === 0) {
        alert('CSV 檔案中沒有有效資料');
        return;
      }

      addParticipantsBatch(data.map((d) => d.name));
      alert(`已匯入 ${data.length} 位參與者`);
    } catch (error) {
      alert('匯入失敗：' + (error as Error).message);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveDuplicates = () => {
    const removed = removeDuplicateParticipants();
    if (removed > 0) {
      alert(`已移除 ${removed} 個重複的姓名`);
    } else {
      alert('沒有重複的姓名');
    }
  };

  const handleArrangeOrder = () => {
    if (participants.length === 0) {
      alert('請先新增參與者');
      return;
    }
    arrangeDrawOrder();
    alert('已重新安排抽獎順序！');
  };

  const handleEdit = (id: string, name: string) => {
    setEditingId(id);
    setEditingName(name);
  };

  const handleSaveEdit = () => {
    if (!editingName.trim()) {
      alert('姓名不能為空');
      return;
    }
    if (editingId) {
      updateParticipant(editingId, { name: editingName.trim() });
      setEditingId(null);
      setEditingName('');
    }
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`確定要刪除「${name}」嗎？`)) {
      deleteParticipant(id);
    }
  };

  const handleClearAll = () => {
    if (confirm('確定要清空所有參與者嗎？此操作無法復原。')) {
      clearParticipants();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 左側：人員管理 */}
      <div className="lg:col-span-2 space-y-6">
        {/* 新增人員 */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-party-dark mb-4">人員管理</h2>

          {/* 單一新增 */}
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddParticipant()}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-party-primary focus:border-transparent"
              placeholder="輸入姓名"
            />
            <Button onClick={handleAddParticipant}>新增</Button>
          </div>

          {/* 操作按鈕 */}
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setShowBatchModal(true)}>
              批次貼上
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleImportCSV}
              className="hidden"
              id="import-participants-csv"
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              匯入 CSV
            </Button>

            <Button variant="outline" onClick={handleRemoveDuplicates}>
              去重
            </Button>

            <Button variant="danger" onClick={handleClearAll}>
              清空
            </Button>
          </div>
        </div>

        {/* 人員列表 */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-party-dark">
              參與者列表 ({participants.length})
            </h3>
            <Button onClick={handleArrangeOrder} disabled={participants.length === 0}>
              安排抽獎順序
            </Button>
          </div>

          {participants.length === 0 ? (
            <p className="text-gray-500 text-center py-8">尚未新增任何參與者</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {participants.map((p) => (
                <div
                  key={p.id}
                  className={`flex items-center gap-3 p-3 rounded-lg ${
                    p.hasDrawn ? 'bg-party-secondary/10' : 'bg-gray-50'
                  }`}
                >
                  {p.order && (
                    <span className="text-sm text-gray-500 w-8">#{p.order}</span>
                  )}

                  {editingId === p.id ? (
                    <input
                      type="text"
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSaveEdit()}
                      className="flex-1 px-2 py-1 border rounded"
                      autoFocus
                    />
                  ) : (
                    <span className="flex-1 text-party-dark">{p.name}</span>
                  )}

                  {p.hasDrawn && (
                    <span className="text-xs text-party-secondary bg-party-secondary/20 px-2 py-1 rounded">
                      已抽
                    </span>
                  )}

                  <div className="flex gap-1">
                    {editingId === p.id ? (
                      <>
                        <button
                          onClick={handleSaveEdit}
                          className="text-green-500 hover:text-green-700 px-2"
                        >
                          儲存
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-gray-500 hover:text-gray-700 px-2"
                        >
                          取消
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEdit(p.id, p.name)}
                          className="text-party-secondary hover:text-party-secondary/70 px-2"
                        >
                          編輯
                        </button>
                        <button
                          onClick={() => handleDelete(p.id, p.name)}
                          className="text-red-500 hover:text-red-700 px-2"
                        >
                          刪除
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 右側：抽獎順序 */}
      <div className="lg:col-span-1">
        <DrawOrderPanel />
      </div>

      {/* 批次新增 Modal */}
      <Modal
        isOpen={showBatchModal}
        onClose={() => setShowBatchModal(false)}
        title="批次新增參與者"
        size="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">每行輸入一個姓名：</p>
          <textarea
            value={batchText}
            onChange={(e) => setBatchText(e.target.value)}
            rows={10}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-party-primary focus:border-transparent"
            placeholder="阿明
小美
志豪
..."
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setShowBatchModal(false)}>
              取消
            </Button>
            <Button onClick={handleBatchAdd}>新增</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ParticipantsPage;
