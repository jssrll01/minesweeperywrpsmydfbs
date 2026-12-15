import { createContext, useContext } from 'react';
import useGameEngine from '../hooks/useGame.js';

const Ctx = createContext(null);

export function GameProvider({ children }) {
  const game = useGameEngine();
  return <Ctx.Provider value={game}>{children}</Ctx.Provider>;
}

export function useGameCtx() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useGameCtx must be used inside GameProvider');
  return c;
}
