// File: src/components/GiftCard.tsx

import React from 'react';
import type { Gift } from '../types';

interface GiftCardProps {
  gift: Gift;
  onEdit?: () => void;
  onDelete?: () => void;
  showActions?: boolean;
  size?: 'small' | 'medium' | 'large';
  highlight?: boolean;
}

export const GiftCard: React.FC<GiftCardProps> = ({
  gift,
  onEdit,
  onDelete,
  showActions = true,
  size = 'medium',
  highlight = false,
}) => {
  const sizeClasses = {
    small: 'w-24 h-24',
    medium: 'w-40 h-40',
    large: 'w-64 h-64',
  };

  const textSizeClasses = {
    small: 'text-xs',
    medium: 'text-sm',
    large: 'text-lg',
  };

  return (
    <div
      className={`
        ${sizeClasses[size]}
        bg-white rounded-lg shadow-md overflow-hidden
        ${highlight ? 'ring-4 ring-party-primary animate-pulse-fast' : ''}
        ${gift.isDrawn ? 'opacity-50' : ''}
        transition-all duration-200
      `}
    >
      {/* 圖片區域 */}
      <div className={`${size === 'small' ? 'h-12' : size === 'medium' ? 'h-24' : 'h-40'} bg-gray-100 flex items-center justify-center`}>
        {gift.imageUrl ? (
          <img
            src={gift.imageUrl}
            alt={gift.name || gift.code}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="text-4xl">🎁</div>
        )}
      </div>

      {/* 資訊區域 */}
      <div className="p-2">
        <p className={`font-bold text-party-dark ${textSizeClasses[size]} truncate`}>
          {gift.code}
        </p>
        {gift.name && (
          <p className={`text-gray-600 ${textSizeClasses[size]} truncate`}>
            {gift.name}
          </p>
        )}
        {gift.isDrawn && (
          <span className="text-xs text-party-primary">已被抽走</span>
        )}
      </div>

      {/* 操作按鈕 */}
      {showActions && !gift.isDrawn && (
        <div className="flex border-t">
          {onEdit && (
            <button
              onClick={onEdit}
              className="flex-1 py-1 text-xs text-party-secondary hover:bg-party-secondary/10 transition-colors"
            >
              編輯
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              className="flex-1 py-1 text-xs text-red-500 hover:bg-red-50 transition-colors border-l"
            >
              刪除
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default GiftCard;
