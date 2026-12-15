import { lazy } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import ErrorBoundary from './components/layout/ErrorBoundary.jsx';
import AppShell from './components/layout/AppShell.jsx';
import { DataProvider } from './store/DataContext.jsx';
import { ToastProvider } from './store/ToastContext.jsx';
import { ConfirmProvider } from './store/ConfirmContext.jsx';
import { GameProvider } from './store/GameContext.jsx';

const Home = lazy(() => import('./pages/Home.jsx'));
const Daily = lazy(() => import('./pages/Daily.jsx'));
const Stats = lazy(() => import('./pages/Stats.jsx'));
const History = lazy(() => import('./pages/History.jsx'));
const Achievements = lazy(() => import('./pages/Achievements.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));
const HowToPlay = lazy(() => import('./pages/HowToPlay.jsx'));
const About = lazy(() => import('./pages/About.jsx'));
const NotFound = lazy(() => import('./pages/NotFound.jsx'));

export default function App() {
  return (
    <ErrorBoundary>
      <DataProvider>
        <ToastProvider>
          <ConfirmProvider>
            <GameProvider>
              <HashRouter>
                <Routes>
                  <Route element={<AppShell />}>
                    <Route index element={<Home />} />
                    <Route path="daily" element={<Daily />} />
                    <Route path="stats" element={<Stats />} />
                    <Route path="history" element={<History />} />
                    <Route path="achievements" element={<Achievements />} />
                    <Route path="settings" element={<Settings />} />
                    <Route path="how-to-play" element={<HowToPlay />} />
                    <Route path="about" element={<About />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </HashRouter>
            </GameProvider>
          </ConfirmProvider>
        </ToastProvider>
      </DataProvider>
    </ErrorBoundary>
  );
}
