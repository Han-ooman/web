import { useEffect, useRef, useState } from 'react';
import {
  Accessibility,
  Contrast,
  Link2,
  Pause,
  RotateCcw,
  Type,
  X,
  AlignLeft,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import '../../styles/accessibility.css';

const options = [
  ['text', Type],
  ['spacing', AlignLeft],
  ['contrast', Contrast],
  ['links', Link2],
  ['motion', Pause],
] as const;
type Option = (typeof options)[number][0];

function apply(key: Option, enabled: boolean) {
  document.documentElement.toggleAttribute('data-sk-' + key, enabled);
  if (key === 'motion') window.dispatchEvent(new Event('sk-motion'));
}

export function AccessibilityTools() {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Option[]>([]);
  useEffect(() => {
    const saved: Option[] = [];
    for (const [key] of options) {
      try {
        if (localStorage.getItem('sk-' + key) === '1') saved.push(key);
      } catch {
        /* Storage is optional. */
      }
      apply(key, saved.includes(key));
    }
    setActive(saved);
    return () => {
      for (const [key] of options) apply(key, false);
    };
  }, []);
  function update(next: Option[]) {
    setActive(next);
    for (const [key] of options) {
      const on = next.includes(key);
      apply(key, on);
      try {
        localStorage.setItem('sk-' + key, on ? '1' : '0');
      } catch {
        /* Use session state. */
      }
    }
  }
  return (
    <>
      <button
        className="sk-access"
        type="button"
        aria-haspopup="dialog"
        aria-label={t('access_title')}
        title={t('access_title')}
        onClick={() => dialog.current?.showModal()}
      >
        <Accessibility size={25} aria-hidden />
      </button>
      <dialog
        ref={dialog}
        className="sk-panel"
        aria-labelledby="access-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <div className="sk-panel-title">
            <strong id="access-title">{t('access_title')}</strong>
            <button
              type="button"
              aria-label={t('access_close')}
              onClick={() => dialog.current?.close()}
            >
              <X size={20} aria-hidden />
            </button>
          </div>
          {options.map(([key, Icon]) => {
            const on = active.includes(key);
            return (
              <button
                key={key}
                type="button"
                role="switch"
                aria-checked={on}
                onClick={() =>
                  update(
                    on ? active.filter((k) => k !== key) : [...active, key],
                  )
                }
              >
                <Icon size={19} aria-hidden />
                {t(`access_${key}`)}
                <span aria-hidden />
              </button>
            );
          })}
          <button className="sk-reset" type="button" onClick={() => update([])}>
            <RotateCcw size={16} aria-hidden />
            {t('access_reset')}
          </button>
        </div>
      </dialog>
    </>
  );
}
