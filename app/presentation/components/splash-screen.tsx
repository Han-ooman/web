import { useEffect, useRef, useState } from 'react';
import type { AnimationItem } from 'lottie-web';
import { trackEvent } from '@/infrastructure/analytics/analytics';
import { Logo } from './layout/logo';
import '../styles/splash.css';

export function SplashScreen() {
  const panel = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const root = panel.current;
    const container = stage.current;
    if (!root || !container || closed) return;
    let motionOff = false;
    try {
      motionOff = localStorage.getItem('sk-motion') === '1';
    } catch {
      // Storage can be disabled in private browsing.
    }
    if (motionOff || matchMedia('(prefers-reduced-motion: reduce)').matches ||
        getComputedStyle(root).visibility === 'hidden') {
      root.hidden = true;
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    let player: AnimationItem | undefined;
    let logoDone = false;
    let ready = false;
    let exitTimer: number | undefined;
    const close = () => setClosed(true);
    const finish = () => {
      if (signal.aborted || root.dataset.exit) return;
      root.dataset.exit = 'true';
      exitTimer = window.setTimeout(close, 280);
    };
    const showMascot = () => {
      if (!logoDone || !ready || signal.aborted || root.dataset.exit) return;
      root.dataset.mascot = 'true';
      player?.play();
      trackEvent('splash_mascot_view');
    };

    window.addEventListener('keydown', close, { signal });
    root.addEventListener("pointerdown", close, { signal });
    // CSS starts before hydration. Count that time toward the logo hold.
    const elapsed = Number(root.querySelector('.brand-lockup')?.getAnimations()[0]?.currentTime ?? 0);
    const logoTimer = window.setTimeout(() => {
      logoDone = true;
      showMascot();
    }, Math.max(0, 1000 - elapsed));
    const deadline = window.setTimeout(finish, 2800);

    // Ganti public/splash-maskot.json dengan Lottie mandiri tanpa ekspresi.
    void Promise.all([
      import('lottie-web/build/player/lottie_light'),
      fetch('/splash-maskot.json', { signal }).then((response) => {
        if (!response.ok) throw new Error('Splash unavailable');
        return response.json();
      }),
    ]).then(([{ default: lottie }, animationData]) => {
      if (signal.aborted || root.dataset.exit) return;
      player = lottie.loadAnimation({
        container, animationData, renderer: 'svg', loop: false, autoplay: false,
      });
      player.addEventListener('DOMLoaded', () => {
        ready = true;
        showMascot();
      });
      player.addEventListener('complete', finish);
      player.addEventListener('data_failed', finish);
    }).catch(finish);

    return () => {
      controller.abort();
      window.clearTimeout(logoTimer);
      window.clearTimeout(deadline);
      window.clearTimeout(exitTimer);
      player?.destroy();
    };
  }, [closed]);

  if (closed) return null;
  return (
    <div ref={panel} className="sk-splash" aria-hidden="true">
      <div className="sk-splash-logo"><Logo h={64} eager /></div>
      <div className="sk-splash-stage" ref={stage} />
    </div>
  );
}
