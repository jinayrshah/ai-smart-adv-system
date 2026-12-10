import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cropLabel, soilLabel, stateLabel } from '../../i18n/labels';
import { Loader2, LogOut, Pencil } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { FarmerProfileView } from '../../lib/farmerProfile';
import { formatIsoDate } from '../../lib/farmerProfile';
import { LanguageSelector } from '../LanguageSelector';

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  const { t } = useTranslation();
  return (
    <div className="flex justify-between gap-6 py-3 border-b border-line last:border-0">
      <dt className="text-ink-soft">{k}</dt>
      <dd className="text-ink font-medium text-right num">{v ?? <span className="text-ink-muted font-normal">{t('farm.notAdded')}</span>}</dd>
    </div>
  );
}

/** One place for the farm, the crop and the account. */
export const FarmView: React.FC<{ farmView: FarmerProfileView | null; onEditFarm: () => void }> = ({ farmView, onEditFarm }) => {
  const { t } = useTranslation();
  const { user, changePassword, logout } = useAuth();
  const farm = farmView?.farm;
  const crop = farmView?.crop;
  const npk = farm?.npk || {};
  const hasNpk = [npk.n, npk.p, npk.k, npk.ph].some((x) => x != null);

  const [pwOpen, setPwOpen] = useState(false);
  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pwBusy, setPwBusy] = useState(false);

  const savePw = async (e: React.FormEvent) => {
    e.preventDefault();
    // The server requires 8 (server.ts); this used to allow 6 and then fail there.
    if (newPw.length < 8) return setPwMsg({ ok: false, text: t('farm.pwShort') });
    setPwBusy(true);
    try {
      await changePassword(oldPw, newPw);
      setPwMsg({ ok: true, text: t('farm.pwChanged') });
      setOldPw(''); setNewPw(''); setPwOpen(false);
    } catch (err: any) {
      setPwMsg({ ok: false, text: err.message || t('farm.pwFailed') });
    } finally {
      setPwBusy(false);
    }
  };

  const input = 'w-full h-12 rounded-xl border border-line bg-surface px-4 text-base';

  return (
    <div className="space-y-4 pb-28 lg:pb-8">
      <header className="pt-2 pb-2 flex items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-ink">{farmView?.fullName || user?.name || t('farm.yourFarm')}</h1>
          <p className="mt-1 text-ink-soft">{user?.identifier}</p>
        </div>
        <button onClick={onEditFarm} className="h-11 px-5 rounded-full bg-brand text-white font-semibold flex items-center gap-2 shrink-0">
          <Pencil size={16} aria-hidden /> {t('farm.editFarm')}
        </button>
      </header>

      <div className="grid md:grid-cols-2 gap-4">
        <section className="bg-surface rounded-2xl p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-ink mb-2">{t('farm.field')}</h2>
          <dl>
            <Row k={t('farm.name')} v={farm?.name} />
            <Row k={t('farm.location')} v={farm ? [farm.district, farm.state && stateLabel(t, farm.state)].filter(Boolean).join(', ') || null : null} />
            <Row k={t('farm.coords')} v={farm?.lat != null && farm?.lon != null ? `${farm.lat.toFixed(4)}, ${farm.lon.toFixed(4)}` : null} />
            <Row k={t('farm.size')} v={farm?.fieldSizeAcres != null ? t('farm.acres', { n: farm.fieldSizeAcres }) : null} />
            <Row k={t('farm.irrigation')} v={farm?.irrigationType ? t(`farm.irr_${farm.irrigationType}`, { defaultValue: farm.irrigationType }) : null} />
          </dl>
        </section>

        <section className="bg-surface rounded-2xl p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-ink mb-2">{t('farm.cropSoil')}</h2>
          <dl>
            <Row k={t('farm.crop')} v={crop ? `${cropLabel(t, crop.name)}${crop.variety ? ` (${crop.variety})` : ''}` : null} />
            <Row k={t('farm.sown')} v={crop?.sowingDate ? formatIsoDate(crop.sowingDate) : crop ? t('farm.notSown') : null} />
            <Row k={t('farm.season')} v={crop?.season ? t(`farm.season_${crop.season}`, { defaultValue: crop.season }) : null} />
            <Row k={t('farm.soilType')} v={farm?.soilType ? soilLabel(t, farm.soilType) : farm?.soilType} />
            <Row k={t('farm.soilTest')} v={hasNpk ? `${npk.n ?? '–'} / ${npk.p ?? '–'} / ${npk.k ?? '–'}, ${npk.ph ?? '–'}` : null} />
          </dl>
        </section>
      </div>

      <section className="bg-surface rounded-2xl p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-ink mb-2">{t('farm.account')}</h2>
        <div className="flex items-center justify-between gap-4 py-3 border-b border-line">
          <span className="text-ink-soft">{t('farm.language')}</span>
          <LanguageSelector variant="light" />
        </div>
        <div className="py-3 border-b border-line">
          <div className="flex items-center justify-between gap-4">
            <span className="text-ink-soft">{t('farm.password')}</span>
            <button onClick={() => { setPwOpen(!pwOpen); setPwMsg(null); }} className="text-brand font-medium underline underline-offset-4">
              {pwOpen ? t('common.cancel') : t('farm.change')}
            </button>
          </div>
          {pwOpen && (
            <form onSubmit={savePw} className="mt-4 grid sm:grid-cols-[1fr_1fr_auto] gap-3">
              <div>
                <label htmlFor="pw-old" className="sr-only">{t('farm.currentPw')}</label>
                <input id="pw-old" type="password" placeholder={t('farm.currentPw')} autoComplete="current-password" className={input} value={oldPw} onChange={(e) => setOldPw(e.target.value)} />
              </div>
              <div>
                <label htmlFor="pw-new" className="sr-only">{t('farm.newPw')}</label>
                <input id="pw-new" type="password" placeholder={t('farm.newPw')} autoComplete="new-password" className={input} value={newPw} onChange={(e) => setNewPw(e.target.value)} />
              </div>
              <button disabled={pwBusy} className="h-12 px-5 rounded-full bg-brand text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-60">
                {pwBusy && <Loader2 size={16} className="animate-spin" />} {t('common.save')}
              </button>
            </form>
          )}
          {pwMsg && <p role="status" className={`mt-2 text-sm ${pwMsg.ok ? 'text-good' : 'text-bad'}`}>{pwMsg.text}</p>}
        </div>
        <button onClick={logout} className="mt-3 h-11 px-4 -ml-4 rounded-full text-bad font-medium flex items-center gap-2 hover:bg-bad-bg">
          <LogOut size={18} aria-hidden /> {t('farm.signOut')}
        </button>
      </section>
    </div>
  );
};
