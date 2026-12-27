// TapTap H5 MiniGame bridge (IAA Rewarded Video + lifecycle hooks).
// Falls back cleanly to a local mock dialog in normal desktop/mobile browsers for dev testing.
(function (root) {
  'use strict';

  const hasTapContainer = () =>
    typeof root.tap !== 'undefined' && typeof root.tap.createRewardedVideoAd === 'function';

  let rewardedAd = null;
  let adLoaded = false;
  let pendingResolve = null;

  function initRewardedAd() {
    if (!hasTapContainer() || rewardedAd) return;
    try {
      // TapTap H5 MiniGames require an empty options object (no adUnitId needed).
      rewardedAd = root.tap.createRewardedVideoAd({});
      rewardedAd.onLoad(() => {
        adLoaded = true;
      });
      rewardedAd.onError((err) => {
        adLoaded = false;
        console.warn('[TapBridge] Rewarded video error:', err);
        if (pendingResolve) {
          const done = pendingResolve;
          pendingResolve = null;
          done({ rewarded: false, reason: 'error', err });
        }
      });
      rewardedAd.onClose((res) => {
        const rewarded = !res || res.isEnded === undefined ? true : !!res.isEnded;
        adLoaded = false;
        if (pendingResolve) {
          const done = pendingResolve;
          pendingResolve = null;
          done({ rewarded, reason: rewarded ? 'completed' : 'skipped' });
        }
      });
    } catch (err) {
      console.warn('[TapBridge] Failed to initialize rewarded ad:', err);
      rewardedAd = null;
    }
  }

  /**
   * Show a rewarded video ad for an in-game perk / revive ("鸿沟紧急调停", "朝廷人脉", etc.).
   * @param {string} placement - Human-readable placement tag for debugging.
   * @returns {Promise<{rewarded: boolean, reason: string}>}
   */
  function showRewardedVideo(placement) {
    if (hasTapContainer()) {
      initRewardedAd();
      if (!rewardedAd) {
        return Promise.resolve({ rewarded: false, reason: 'unavailable' });
      }
      return new Promise((resolve) => {
        pendingResolve = resolve;
        rewardedAd.show().catch((err) => {
          console.warn('[TapBridge] show() rejected, trying load() then show():', err);
          if (typeof rewardedAd.load === 'function') {
            rewardedAd.load()
              .then(() => rewardedAd.show())
              .catch((loadErr) => {
                if (pendingResolve) {
                  const done = pendingResolve;
                  pendingResolve = null;
                  done({ rewarded: false, reason: 'load_failed', err: loadErr });
                }
              });
          } else if (pendingResolve) {
            const done = pendingResolve;
            pendingResolve = null;
            done({ rewarded: false, reason: 'show_failed', err });
          }
        });
      });
    }

    // Local browser dev mock so ad placements can be tested without the TapTap container.
    return new Promise((resolve) => {
      const ok = root.confirm(
        `[本地模拟激励视频]\n广告位：${placement || 'default'}\n\n点击「确定」模拟完整观看并下发奖励，点击「取消」模拟中途关闭。`
      );
      resolve({ rewarded: !!ok, reason: ok ? 'mock_completed' : 'mock_skipped' });
    });
  }

  root.TapBridge = Object.freeze({
    isTapTap: hasTapContainer,
    isAdReady: () => (hasTapContainer() ? adLoaded : true),
    preload: initRewardedAd,
    showRewardedVideo
  });

  if (hasTapContainer()) {
    initRewardedAd();
  }
})(window);
