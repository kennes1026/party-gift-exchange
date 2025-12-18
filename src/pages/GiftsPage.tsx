// File: src/pages/GiftsPage.tsx

import React, { useState, useRef } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Button, Modal, GiftCard } from '../components';
import { parseGiftsCSV, readFileAsText } from '../utils';

export const GiftsPage: React.FC = () => {
  const gifts = useAppStore((state) => state.gifts);
  const addGift = useAppStore((state) => state.addGift);
  const updateGift = useAppStore((state) => state.updateGift);
  const deleteGift = useAppStore((state) => state.deleteGift);
  const clearGifts = useAppStore((state) => state.clearGifts);

  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [editingGift, setEditingGift] = useState<{
    id: string;
    code: string;
    name: string;
    imageUrl: string;
  } | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleAddGift = () => {
    if (!newCode.trim()) {
      alert('請輸入禮物編號');
      return;
    }

    const success = addGift(newCode.trim(), newName.trim(), newImageUrl || null);
    if (!success) {
      alert('禮物編號已存在，請使用不同的編號');
      return;
    }

    setNewCode('');
    setNewName('');
    setNewImageUrl('');
    setShowAddModal(false);
  };

  const handleImportCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const content = await readFileAsText(file);
      const data = parseGiftsCSV(content);

      if (data.length === 0) {
        alert('CSV 檔案中沒有有效資料');
        return;
      }

      let added = 0;
      let skipped = 0;

      for (const item of data) {
        const success = addGift(item.code, item.name || '');
        if (success) {
          added++;
        } else {
          skipped++;
        }
      }

      if (skipped > 0) {
        alert(`已匯入 ${added} 個禮物，跳過 ${skipped} 個重複編號`);
      } else {
        alert(`已匯入 ${added} 個禮物`);
      }
    } catch (error) {
      alert('匯入失敗：' + (error as Error).message);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    isEditing: boolean = false
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (isEditing && editingGift) {
        setEditingGift({ ...editingGift, imageUrl: dataUrl });
      } else {
        setNewImageUrl(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleEdit = (gift: typeof gifts[0]) => {
    setEditingGift({
      id: gift.id,
      code: gift.code,
      name: gift.name,
      imageUrl: gift.imageUrl || '',
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = () => {
    if (!editingGift) return;

    if (!editingGift.code.trim()) {
      alert('禮物編號不能為空');
      return;
    }

    // 檢查編號是否與其他禮物重複
    const duplicate = gifts.find(
      (g) => g.code === editingGift.code.trim() && g.id !== editingGift.id
    );
    if (duplicate) {
      alert('禮物編號已存在');
      return;
    }

    updateGift(editingGift.id, {
      code: editingGift.code.trim(),
      name: editingGift.name.trim(),
      imageUrl: editingGift.imageUrl || null,
    });

    setEditingGift(null);
    setShowEditModal(false);
  };

  const handleDelete = (gift: typeof gifts[0]) => {
    if (confirm(`確定要刪除禮物「${gift.code}」嗎？`)) {
      deleteGift(gift.id);
    }
  };

  const handleClearAll = () => {
    if (confirm('確定要清空所有禮物嗎？此操作無法復原。')) {
      clearGifts();
    }
  };

  const availableGifts = gifts.filter((g) => !g.isDrawn);
  const drawnGifts = gifts.filter((g) => g.isDrawn);

  return (
    <div className="space-y-6">
      {/* 操作區 */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-party-dark">禮物管理</h2>
          <div className="flex gap-2">
            <Button onClick={() => setShowAddModal(true)}>新增禮物</Button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleImportCSV}
              className="hidden"
              id="import-gifts-csv"
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              匯入 CSV
            </Button>

            <Button variant="danger" onClick={handleClearAll}>
              清空
            </Button>
          </div>
        </div>

        <p className="text-sm text-gray-600">
          共 {gifts.length} 個禮物（可抽取：{availableGifts.length}，已抽走：{drawnGifts.length}）
        </p>
      </div>

      {/* 禮物卡片牆 */}
      {gifts.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <div className="text-6xl mb-4">🎁</div>
          <p className="text-gray-500">尚未新增任何禮物</p>
          <p className="text-sm text-gray-400 mt-2">
            點擊「新增禮物」或「匯入 CSV」開始新增
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex flex-wrap gap-4">
            {gifts.map((gift) => (
              <GiftCard
                key={gift.id}
                gift={gift}
                onEdit={() => handleEdit(gift)}
                onDelete={() => handleDelete(gift)}
                showActions={!gift.isDrawn}
              />
            ))}
          </div>
        </div>
      )}

      {/* 新增禮物 Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="新增禮物"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              禮物編號 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-party-primary focus:border-transparent"
              placeholder="例如：G01"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              禮物名稱（選填）
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-party-primary focus:border-transparent"
              placeholder="例如：星巴克禮券"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              禮物照片（選填）
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleImageUpload(e)}
              className="w-full"
            />
            {newImageUrl && (
              <div className="mt-2">
                <img
                  src={newImageUrl}
                  alt="預覽"
                  className="w-32 h-32 object-cover rounded-lg"
                />
                <button
                  onClick={() => setNewImageUrl('')}
                  className="text-sm text-red-500 mt-1"
                >
                  移除圖片
                </button>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setShowAddModal(false)}>
              取消
            </Button>
            <Button onClick={handleAddGift}>新增</Button>
          </div>
        </div>
      </Modal>

      {/* 編輯禮物 Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="編輯禮物"
        size="md"
      >
        {editingGift && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                禮物編號 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={editingGift.code}
                onChange={(e) =>
                  setEditingGift({ ...editingGift, code: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-party-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                禮物名稱
              </label>
              <input
                type="text"
                value={editingGift.name}
                onChange={(e) =>
                  setEditingGift({ ...editingGift, name: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-party-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                禮物照片
              </label>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(e, true)}
                className="w-full"
              />
              {editingGift.imageUrl && (
                <div className="mt-2">
                  <img
                    src={editingGift.imageUrl}
                    alt="預覽"
                    className="w-32 h-32 object-cover rounded-lg"
                  />
                  <button
                    onClick={() =>
                      setEditingGift({ ...editingGift, imageUrl: '' })
                    }
                    className="text-sm text-red-500 mt-1"
                  >
                    移除圖片
                  </button>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={() => setShowEditModal(false)}>
                取消
              </Button>
              <Button onClick={handleSaveEdit}>儲存</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default GiftsPage;
