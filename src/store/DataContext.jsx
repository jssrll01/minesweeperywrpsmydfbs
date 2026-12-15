import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { loadData, saveData, defaultData, sanitizeSettings } from '../lib/storage.js';
import { applyResult, removeHistoryEntry, clearHistoryData, resetStatsData } from '../lib/progress.js';
import { configureSound } from '../lib/sound.js';
import { configureHaptics } from '../lib/haptics.js';
import { clampBoard } from '../lib/constants.js';

const Ctx = createContext(null);
const THEME_COLOR = { midnight: '#0b0f17', graphite: '#0f1012', oled: '#000000' };

function setAttr(el, name, val) {
  if (val) el.setAttribute('data-' + name, val);
  else el.removeAttribute('data-' + name);
}

export function DataProvider({ children }) {
  const initial = useRef(null);
  if (!initial.current) initial.current = loadData();
  const [data, setData] = useState(initial.current.data);
  const recovered = initial.current.recovered;
  const ref = useRef(initial.current.data);
  const dirty = useRef(false);
  const timer = useRef(0);
  const [saveOk, setSaveOk] = useState(true);
  const [reduced, setReduced] = useState(false);

  const flush = useCallback(() => {
    if (timer.current) { clearTimeout(timer.current); timer.current = 0; }
    if (!dirty.current) return;
    dirty.current = false;
    setSaveOk(saveData(ref.current));
  }, []);

  const commit = useCallback((next) => {
    ref.current = next;
    dirty.current = true;
    setData(next);
  }, []);

  useEffect(() => {
    if (!dirty.current) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 200);
  }, [data, flush]);

  useEffect(() => {
    const onHide = () => flush();
    const onVis = () => { if (document.visibilityState === 'hidden') flush(); };
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onVis);
      flush();
    };
  }, [flush]);

  useEffect(() => {
    let mq;
    try { mq = window.matchMedia('(prefers-reduced-motion: reduce)'); } catch (e) { return undefined; }
    const h = () => setReduced(mq.matches);
    h();
    if (mq.addEventListener) mq.addEventListener('change', h);
    else if (mq.addListener) mq.addListener(h);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', h);
      else if (mq.removeListener) mq.removeListener(h);
    };
  }, []);

  const s = data.settings;
  useEffect(() => {
    const el = document.documentElement;
    setAttr(el, 'theme', s.theme);
    setAttr(el, 'accent', s.accent);
    setAttr(el, 'numbers', s.numberStyle === 'classic' ? '' : s.numberStyle);
    let anim = s.animSpeed === 'normal' ? '' : s.animSpeed;
    if (!anim && s.respectReducedMotion && reduced) anim = 'reduced';
    setAttr(el, 'anim', anim);
    setAttr(el, 'density', s.density === 'compact' ? 'compact' : '');
    setAttr(el, 'hand', s.leftHanded ? 'left' : '');
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', THEME_COLOR[s.theme] || '#0b0f17');
  }, [s, reduced]);

  useEffect(() => { configureSound(s.sound, s.volume); }, [s.sound, s.volume]);
  useEffect(() => { configureHaptics(s.haptics); }, [s.haptics]);

  const actions = useMemo(() => ({
    getData: () => ref.current,
    updateSettings: (patch) => commit({ ...ref.current, settings: sanitizeSettings({ ...ref.current.settings, ...patch }) }),
    recordResult: (entry) => {
      const out = applyResult(ref.current, entry);
      commit(out.data);
      flush();
      return out;
    },
    deleteHistory: (id) => commit(removeHistoryEntry(ref.current, id)),
    clearHistory: () => { commit(clearHistoryData(ref.current)); flush(); },
    resetStats: () => { commit(resetStatsData(ref.current)); flush(); },
    resetAll: () => { commit(defaultData()); flush(); },
    importData: (d) => { commit(d); flush(); },
    setLastCustom: (b) => commit({ ...ref.current, lastCustom: clampBoard(b.rows, b.cols, b.mines) }),
    markOnboarded: () => commit({ ...ref.current, meta: { ...ref.current.meta, onboarded: true } }),
    dismissInstallHint: () => commit({ ...ref.current, meta: { ...ref.current.meta, installHintDismissed: true } })
  }), [commit, flush]);

  const value = useMemo(() => ({ data, settings: data.settings, saveOk, recovered, ...actions }), [data, saveOk, recovered, actions]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useData() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useData must be used inside DataProvider');
  return c;
}

export function useSettings() {
  const c = useData();
  return [c.settings, c.updateSettings];
}
