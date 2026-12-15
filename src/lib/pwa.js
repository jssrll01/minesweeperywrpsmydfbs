const listeners = new Set();
let deferred = null;
let updateReg = null;
let updateRequested = false;
let started = false;

export function isStandalone() {
  try {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  } catch (e) { return false; }
}

export function isIOS() {
  try {
    const ua = navigator.userAgent || '';
    return /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  } catch (e) { return false; }
}

let state = { canInstall: false, installed: false, updateReady: false };

function emit(patch) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getSnapshot() {
  return state;
}

export function initPwa() {
  if (started || typeof window === 'undefined') return;
  started = true;
  state = { ...state, installed: isStandalone() };

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    emit({ canInstall: true });
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    emit({ canInstall: false, installed: true });
  });

  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      const check = () => {
        if (reg.waiting && navigator.serviceWorker.controller) {
          updateReg = reg;
          emit({ updateReady: true });
        }
      };
      check();
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        if (!w) return;
        w.addEventListener('statechange', () => { if (w.state === 'installed') check(); });
      });
      setInterval(() => { reg.update().catch(() => {}); }, 3600000);
    }).catch(() => {});

    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (reloaded || !updateRequested) return;
      reloaded = true;
      window.location.reload();
    });
  });
}

export async function promptInstall() {
  if (!deferred) return 'unavailable';
  try {
    deferred.prompt();
    const r = await deferred.userChoice;
    deferred = null;
    emit({ canInstall: false });
    return r.outcome;
  } catch (e) {
    return 'unavailable';
  }
}

export function applyUpdate() {
  if (updateReg && updateReg.waiting) {
    updateRequested = true;
    updateReg.waiting.postMessage({ type: 'SKIP_WAITING' });
  }
}
