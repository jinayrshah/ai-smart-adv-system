import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const key = (userId: string) => `km_coach_done_${userId}`;

/**
 * A three-step first-run guide on Today: the crop stage, asking the advisor, switching language.
 * Each step outlines the part of the screen it talks about. Dismissed once per account.
 */
export const CoachMarks: React.FC<{ userId: string; active: boolean }> = ({ userId, active }) => {
  const { t } = useTranslation();
  const [step, setStep] = useState<number | null>(null);

  useEffect(() => {
    if (!active || step !== null) return;
    let done = false;
    try { done = localStorage.getItem(key(userId)) === '1'; } catch { /* storage blocked: show it */ }
    if (!done) { const id = setTimeout(() => setStep(0), 900); return () => clearTimeout(id); }
  }, [active, userId]);

  const steps = [
    { target: 'stage', title: t('coach.stageTitle', 'Your crop, today'), body: t('coach.stageBody', 'The stage comes from the weather at your field since sowing. Tap “How we know” on any card to see the numbers behind it.') },
    { target: 'ask', title: t('coach.askTitle', 'Ask anything'), body: t('coach.askBody', 'Type a question or send a photo of a sick leaf. Answers use your farm’s stage, weather and prices, and say when data is missing.') },
    { target: 'lang', title: t('coach.langTitle', 'Your language'), body: t('coach.langBody', 'Switch between English, हिन्दी, मराठी, ગુજરાતી, ಕನ್ನಡ and తెలుగు at any time.') },
  ];
  const cur = step !== null && active ? steps[step] : null;

  useEffect(() => {
    if (!cur) return;
    const el = document.querySelector<HTMLElement>(`[data-coach="${cur.target}"]`);
    if (!el) return;
    el.classList.add('coach-target');
    if (cur.target !== 'lang') el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    return () => el.classList.remove('coach-target');
  }, [cur?.target]);

  if (!cur) return null;
  const finish = () => {
    try { localStorage.setItem(key(userId), '1'); } catch { /* ignore */ }
    setStep(null);
  };
  const last = step === steps.length - 1;

  return (
    <div role="dialog" aria-labelledby="coach-title" aria-live="polite"
      className="sheet-in fixed z-50 inset-x-4 bottom-24 lg:bottom-8 lg:left-auto lg:right-8 lg:w-96 sm:mx-auto sm:max-w-md bg-ink text-white rounded-2xl p-5 shadow-xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-white/70 num">{step! + 1} / {steps.length}</p>
          <h2 id="coach-title" className="text-lg font-semibold">{cur.title}</h2>
        </div>
        <button onClick={finish} aria-label={t('coach.close', 'Close guide')} className="w-11 h-11 -mr-2 -mt-2 rounded-full flex items-center justify-center text-white/80 hover:bg-white/10">
          <X size={18} />
        </button>
      </div>
      <p className="mt-2 text-white/90 leading-relaxed">{cur.body}</p>
      <div className="mt-4 flex items-center justify-between">
        <button onClick={finish} className="h-11 px-2 text-white/75 hover:text-white">{t('coach.skip', 'Skip')}</button>
        <button onClick={() => (last ? finish() : setStep(step! + 1))} className="h-11 px-6 rounded-full bg-accent text-brand font-semibold">
          {last ? t('coach.done', 'Got it') : t('common.next', 'Next')}
        </button>
      </div>
    </div>
  );
};
