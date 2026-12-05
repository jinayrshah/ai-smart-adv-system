import React, { useEffect, useRef, useState } from 'react';
import { Info, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export type Fact = [label: string, value: React.ReactNode];

/**
 * "How we know": a link that opens a short sheet with the inputs and the source behind a number,
 * so a farmer (or a judge) can see the advice is computed, not made up.
 */
export const HowWeKnow: React.FC<{ title: string; facts: Fact[]; method: React.ReactNode; source?: React.ReactNode }> = ({ title, facts, method, source }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); openerRef.current?.focus(); };
  }, [open]);

  return (
    <>
      <button ref={openerRef} type="button" onClick={() => setOpen(true)}
        className="mt-3 -ml-1 h-11 px-1 inline-flex items-center gap-1.5 text-sm text-brand font-medium underline-offset-4 hover:underline">
        <Info size={16} aria-hidden /> {t('know.link', 'How we know')}
      </button>
      {open && (
        <div className="fixed inset-0 z-50 bg-ink/40 flex items-end sm:items-center justify-center sm:p-6" onClick={() => setOpen(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="know-title" onClick={(e) => e.stopPropagation()}
            className="sheet-in w-full sm:max-w-lg bg-surface rounded-t-2xl sm:rounded-2xl p-6 max-h-[85vh] overflow-y-auto shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-ink-soft">{t('know.link', 'How we know')}</p>
                <h2 id="know-title" className="text-xl font-semibold text-ink">{title}</h2>
              </div>
              <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label={t('common.close', 'Close')}
                className="w-11 h-11 -mr-2 -mt-1 rounded-full flex items-center justify-center text-ink-soft hover:bg-ash">
                <X size={20} />
              </button>
            </div>
            <p className="mt-3 text-ink leading-relaxed">{method}</p>
            {facts.length > 0 && (
              <dl className="mt-4 rounded-xl bg-ground divide-y divide-line">
                {facts.map(([k, v]) => (
                  <div key={k} className="px-4 py-2.5 flex items-baseline justify-between gap-4">
                    <dt className="text-ink-soft">{k}</dt>
                    <dd className="font-medium text-ink num text-right">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            {source && <p className="mt-4 text-sm text-ink-muted">{t('know.source', 'Source')}: {source}</p>}
          </div>
        </div>
      )}
    </>
  );
};
