import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register scoped Service Worker for full offline PWA support (safe for GitHub Pages subdirectories)
registerSW({
  immediate: true,
  onRegisterError() {
    // Gracefully ignore in environments where Service Workers are restricted
  }
});

createRoot(document.getElementById('root')!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>
);
