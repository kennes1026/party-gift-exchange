// File: src/pages/DrawPage.tsx

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useAppStore,
  selectCurrentParticipant,
  selectRemainingParticipants,
  selectRemainingGifts,
  selectOrderedParticipants,
} from '../store/useAppStore';
import { Button, DrawOrderPanel } from '../components';
import { soundManager } from '../sound/SoundManager';
import { getRandomItem } from '../utils';

export const DrawPage: React.FC = () => {
  const navigate = useNavigate();

  const activity = useAppStore((state) => state.activity);
  const drawState = useAppStore((state) => state.drawState);
  const currentGift = useAppStore((state) => state.currentGift);
  const soundSettings = useAppStore((state) => state.soundSettings);

  const currentParticipant = useAppStore(selectCurrentParticipant);
  const remainingParticipants = useAppStore(selectRemainingParticipants);
  const remainingGifts = useAppStore(selectRemainingGifts);
  const orderedParticipants = useAppStore(selectOrderedParticipants);

  const startRolling = useAppStore((state) => state.startRolling);
  const stopRolling = useAppStore((state) => state.stopRolling);
  const reroll = useAppStore((state) => state.reroll);
  const confirmAndNext = useAppStore((state) => state.confirmAndNext);
  const resetDraw = useAppStore((state) => state.resetDraw);
  const setCurrentGift = useAppStore((state) => state.setCurrentGift);

  const [displayGift, setDisplayGift] = useState(currentGift);
  const [countdown, setCountdown] = useState(activity.rollDuration);
  const rollingIntervalRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);

  // 取得目前抽獎者的順序號
  const currentOrder = currentParticipant?.order ?? 0;
  const totalParticipants = orderedParticipants.length;

  // 清理計時器
  const clearTimers = useCallback(() => {
    if (rollingIntervalRef.current) {
      clearInterval(rollingIntervalRef.current);
      rollingIntervalRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
  }, []);

  // 頁面離開時清理
  useEffect(() => {
    return () => {
      clearTimers();
      soundManager.stop('rolling');
    };
  }, [clearTimers]);

  // 同步 currentGift 到 displayGift
  useEffect(() => {
    if (drawState !== 'Rolling') {
      setDisplayGift(currentGift);
    }
  }, [currentGift, drawState]);

  // 開始抽獎
  const handleStartRolling = useCallback(() => {
    if (remainingGifts.length === 0) {
      alert('已經沒有可抽的禮物了！');
      return;
    }

    if (!currentParticipant) {
      alert('沒有待抽的參與者！');
      return;
    }

    startRolling();
    setCountdown(activity.rollDuration);

    // 播放抽獎音效
    if (soundSettings.rollingEnabled && !soundSettings.isMuted) {
      soundManager.play('rolling');
    }

    // 禮物輪播
    rollingIntervalRef.current = window.setInterval(() => {
      const randomGift = getRandomItem(remainingGifts);
      if (randomGift) {
        setDisplayGift(randomGift);
      }
    }, 80);

    // 倒數計時
    countdownIntervalRef.current = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // 時間到，停止抽獎
          clearTimers();

          // 停止抽獎音效
          soundManager.stop('rolling');

          // 隨機選擇最終禮物
          const finalGift = getRandomItem(remainingGifts);
          if (finalGift) {
            setDisplayGift(finalGift);
            stopRolling(finalGift);

            // 播放抽中音效
            if (soundSettings.resultEnabled && !soundSettings.isMuted) {
              soundManager.play('result');
            }
          }

          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [
    remainingGifts,
    currentParticipant,
    activity.rollDuration,
    soundSettings,
    startRolling,
    stopRolling,
    clearTimers,
  ]);

  // 重抽
  const handleReroll = useCallback(() => {
    if (drawState !== 'Locked') {
      alert('請先完成抽獎後再重抽');
      return;
    }

    const success = reroll();
    if (!success) {
      alert(`重抽次數已達上限（每人最多 ${activity.maxRerollCount} 次）`);
      return;
    }

    setDisplayGift(null);
  }, [drawState, reroll, activity.maxRerollCount]);

  // 下一位
  const handleNext = useCallback(() => {
    if (drawState !== 'Locked') {
      alert('請先完成抽獎');
      return;
    }

    confirmAndNext();
    setDisplayGift(null);
  }, [drawState, confirmAndNext]);

  // 重置
  const handleReset = useCallback(() => {
    if (!confirm('確定要重置抽獎嗎？所有結果將被清空，抽獎順序將重新洗牌。')) {
      return;
    }

    clearTimers();
    soundManager.stop('rolling');
    resetDraw();
    setDisplayGift(null);
    setCountdown(activity.rollDuration);
  }, [clearTimers, resetDraw, activity.rollDuration]);

  // 檢查是否可以開始抽獎
  const canStart =
    drawState === 'Idle' &&
    remainingGifts.length > 0 &&
    remainingParticipants.length > 0;

  // 檢查是否完成
  if (drawState === 'Completed') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="text-8xl">🎉</div>
        <h2 className="text-3xl font-bold text-party-dark">抽獎完成！</h2>
        <p className="text-gray-600">所有參與者都已完成抽獎</p>
        <div className="flex gap-4">
          <Button onClick={() => navigate('/results')}>查看結果</Button>
          <Button variant="outline" onClick={handleReset}>
            重新開始
          </Button>
        </div>
      </div>
    );
  }

  // 檢查資料是否準備好
  if (orderedParticipants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="text-6xl">📋</div>
        <h2 className="text-2xl font-bold text-party-dark">尚未準備好</h2>
        <p className="text-gray-600">請先完成以下步驟：</p>
        <ol className="list-decimal list-inside text-gray-600 space-y-2">
          <li>在「人員管理」頁面新增參與者</li>
          <li>在「禮物管理」頁面新增禮物</li>
          <li>在「人員管理」頁面點擊「安排抽獎順序」</li>
        </ol>
        <div className="flex gap-4">
          <Button onClick={() => navigate('/participants')}>前往人員管理</Button>
          <Button variant="outline" onClick={() => navigate('/gifts')}>
            前往禮物管理
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* 主抽獎區 */}
      <div className="lg:col-span-3 space-y-6">
        {/* 目前抽獎者資訊 */}
        <div className="bg-white rounded-lg shadow-md p-6 text-center">
          <p className="text-sm text-gray-500 mb-2">
            第 {currentOrder} 位 / 共 {totalParticipants} 位
          </p>
          <h2 className="text-3xl font-bold text-party-dark">
            {currentParticipant?.name ?? '—'}
          </h2>
          {currentParticipant && (
            <p className="text-sm text-gray-500 mt-2">
              已使用重抽：{currentParticipant.rerollCount} / {activity.maxRerollCount} 次
            </p>
          )}
        </div>

        {/* 禮物輪播顯示區 */}
        <div className="bg-gradient-to-br from-party-primary/20 to-party-secondary/20 rounded-lg shadow-md p-8 min-h-[300px] flex flex-col items-center justify-center">
          {drawState === 'Rolling' && (
            <div className="text-center mb-4">
              <span className="text-6xl font-bold text-party-primary animate-pulse">
                {countdown}
              </span>
              <p className="text-gray-500 mt-2">秒後停止</p>
            </div>
          )}

          <div
            className={`
              w-64 h-64 bg-white rounded-lg shadow-lg flex flex-col items-center justify-center
              ${drawState === 'Rolling' ? 'animate-gift-roll' : ''}
              ${drawState === 'Locked' ? 'ring-4 ring-party-accent' : ''}
            `}
          >
            {displayGift ? (
              <>
                {displayGift.imageUrl ? (
                  <img
                    src={displayGift.imageUrl}
                    alt={displayGift.name || displayGift.code}
                    className="w-40 h-40 object-cover rounded-lg mb-2"
                  />
                ) : (
                  <div className="text-8xl mb-2">🎁</div>
                )}
                <p className="text-2xl font-bold text-party-dark">
                  {displayGift.code}
                </p>
                {displayGift.name && (
                  <p className="text-lg text-gray-600">{displayGift.name}</p>
                )}
              </>
            ) : (
              <>
                <div className="text-8xl mb-2">❓</div>
                <p className="text-gray-500">準備抽獎</p>
              </>
            )}
          </div>

          {drawState === 'Locked' && (
            <p className="mt-4 text-xl text-party-primary font-semibold">
              恭喜抽中！
            </p>
          )}
        </div>

        {/* 操作按鈕 */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              size="lg"
              onClick={handleStartRolling}
              disabled={!canStart}
            >
              {drawState === 'Rolling' ? '抽獎中...' : '開始抽獎'}
            </Button>

            <Button
              size="lg"
              variant="secondary"
              onClick={handleReroll}
              disabled={
                drawState !== 'Locked' ||
                (currentParticipant?.rerollCount ?? 0) >= activity.maxRerollCount
              }
            >
              重抽
            </Button>

            <Button
              size="lg"
              variant="success"
              onClick={handleNext}
              disabled={drawState !== 'Locked'}
            >
              下一位
            </Button>

            <Button
              size="lg"
              variant="danger"
              onClick={handleReset}
              disabled={drawState === 'Rolling'}
            >
              重置
            </Button>
          </div>
        </div>

        {/* 狀態資訊 */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <p className="text-3xl font-bold text-party-primary">
              {remainingParticipants.length}
            </p>
            <p className="text-sm text-gray-500">剩餘人數</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <p className="text-3xl font-bold text-party-secondary">
              {remainingGifts.length}
            </p>
            <p className="text-sm text-gray-500">剩餘禮物</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4 text-center">
            <p className="text-3xl font-bold text-party-accent">
              {currentParticipant?.rerollCount ?? 0} / {activity.maxRerollCount}
            </p>
            <p className="text-sm text-gray-500">已用重抽次數</p>
          </div>
        </div>
      </div>

      {/* 右側抽獎順序 */}
      <div className="lg:col-span-1">
        <DrawOrderPanel />
      </div>
    </div>
  );
};

export default DrawPage;
