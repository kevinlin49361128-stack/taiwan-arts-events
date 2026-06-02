/**
 * PWA 新版本可用時顯示的細長 banner。
 * 使用者點「更新」即 skipWaiting → reload。
 */
import { useRegisterSW } from 'virtual:pwa-register/react';
import './PwaUpdateBanner.css';

export function PwaUpdateBanner() {
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW();

  if (!needRefresh) return null;

  return (
    <div className="pwa-update-banner" role="alert">
      <span className="pwa-update-banner__text">新版本已就緒</span>
      <button
        type="button"
        className="pwa-update-banner__btn"
        onClick={() => updateServiceWorker(true)}
      >
        立即更新
      </button>
    </div>
  );
}
