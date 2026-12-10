import React, { useEffect, useMemo, useState } from 'react';
import { Check, Crosshair, Loader2, MapPin, Search, Sparkles, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cropLabel, stateLabel } from '../../i18n/labels';
import { submitOnboarding, type OnboardingPayload, type OnboardingResult } from '../../lib/api/farmer';
import { searchWeatherLocations, type LocationSearchResult } from '../../lib/api/weather';
import { fetchCropSuitability, fetchSoilEstimate, type CropSuitabilityRow, type SoilEstimate, type SuitabilityVerdict } from '../../lib/api/advisory';
import { createSampleFarm } from '../../lib/sampleFarm';
import { INDIA_GEO, getDistrictsByState, getDistrictLatLon } from '../../data/indiaGeo';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onComplete?: (result: OnboardingResult) => void;
  initialFarmerId?: string;
  initialName?: string;
  initialFarmView?: any;
  initialProfile?: any;
  /** First-time setup: no way to dismiss until the farm is saved. */
  required?: boolean;
}

const CROPS = ['Wheat', 'Rice', 'Cotton', 'Soybean', 'Maize', 'Tomato', 'Groundnut', 'Onion', 'Chilli', 'Sugarcane'];
const currentSeason = () => { const m = new Date().getMonth() + 1; return m >= 6 && m <= 10 ? 'kharif' : m >= 3 && m <= 5 ? 'zaid' : 'rabi'; };
const SOIL_TYPES = ['Black (काली)', 'Alluvial (जलोढ़)', 'Red (लाल)', 'Loamy (दोमट)', 'Sandy loam (बलुई दोमट)', 'Clay loam (चिकनी दोमट)'];
// Labels come from the farm.* locale keys (irr_*, season_*, fit_*).
const IRRIGATION = ['borewell', 'canal', 'drip', 'sprinkler', 'rainfed'].map((v) => ({ v, l: `farm.irr_${v}` }));
const SEASONS = ['kharif', 'rabi', 'zaid'].map((v) => ({ v, l: `farm.season_${v}` }));

const VERDICT: Record<SuitabilityVerdict, { label: string; cls: string }> = {
  suitable: { label: 'farm.fit_suitable', cls: 'text-good' },
  marginal: { label: 'farm.fit_marginal', cls: 'text-warn' },
  unsuitable: { label: 'farm.fit_unsuitable', cls: 'text-bad' },
  unknown: { label: 'farm.fit_unknown', cls: 'text-ink-muted' },
};

type Loc = { lat: number; lon: number; label: string; source: 'village' | 'gps' | 'district' };

const field = 'w-full h-12 rounded-xl border border-line bg-surface px-4 text-base text-ink';
const label = 'block text-sm font-medium text-ink mb-1.5';

export const FarmerOnboardingModal: React.FC<Props> = ({
  isOpen, onClose, onComplete, initialFarmerId, initialName = '', initialFarmView, initialProfile, required = false,
}) => {
  const { t, i18n } = useTranslation();
  const soilLabel = (s: string) => t(`soilTypes.${s.split(' (')[0].toLowerCase().replace(/ /g, '_')}`, { defaultValue: s });
  const farm0 = initialFarmView?.farm;
  const crop0 = initialFarmView?.crop;

  const [fullName, setFullName] = useState('');
  const [farmName, setFarmName] = useState('');
  const [state, setState] = useState('');
  const [district, setDistrict] = useState('');
  const [loc, setLoc] = useState<Loc | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<LocationSearchResult[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  const [crop, setCrop] = useState('');
  const [variety, setVariety] = useState('');
  const [sown, setSown] = useState(true);
  const [sowingDate, setSowingDate] = useState('');
  const [season, setSeason] = useState('kharif');

  const [fieldSize, setFieldSize] = useState('');
  const [soilType, setSoilType] = useState('');
  const [irrigation, setIrrigation] = useState('');
  const [npk, setNpk] = useState({ n: '', p: '', k: '', ph: '' });

  const [soilEst, setSoilEst] = useState<SoilEstimate | null>(null);
  const [fit, setFit] = useState<CropSuitabilityRow[] | null>(null);
  const [fitState, setFitState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [fitNote, setFitNote] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Fill the form from the saved farm every time it opens, so "Edit farm" edits what is stored.
  useEffect(() => {
    if (!isOpen) return;
    setFullName(initialFarmView?.fullName || initialProfile?.profile?.full_name || initialName || '');
    setFarmName(farm0?.name || '');
    setState(farm0?.state || '');
    setDistrict(farm0?.district || '');
    setLoc(farm0?.lat != null && farm0?.lon != null
      ? { lat: farm0.lat, lon: farm0.lon, label: [farm0.district, farm0.state].filter(Boolean).join(', ') || t('onboard.savedLoc'), source: 'village' }
      : null);
    setCrop(crop0?.name || '');
    setVariety(crop0?.variety || '');
    setSown(crop0 ? Boolean(crop0.sowingDate) : true);
    setSowingDate(crop0?.sowingDate || '');
    setSeason(crop0?.season || currentSeason());
    setFieldSize(farm0?.fieldSizeAcres != null ? String(farm0.fieldSizeAcres) : '');
    setSoilType(farm0?.soilType || '');
    setIrrigation(farm0?.irrigationType || '');
    const n = farm0?.npk || {};
    setNpk({ n: n.n ?? '', p: n.p ?? '', k: n.k ?? '', ph: n.ph ?? '' } as any);
    setError(null); setLocError(null); setResults(null); setQuery(''); setStep(0);
  }, [isOpen, initialFarmView, initialProfile, initialName]);

  // Re-rank crops whenever the field, soil, water source or season changes.
  useEffect(() => {
    if (!isOpen || !loc) { setFit(null); return; }
    let live = true;
    setFitState('loading');
    const timer = setTimeout(() => {
      fetchCropSuitability({ lat: loc.lat, lon: loc.lon, soilType: soilType || undefined, soilPh: npk.ph === '' ? undefined : Number(npk.ph), irrigation: irrigation || undefined, season })
        .then((r) => { if (!live) return; setFit(r.crops); setFitNote(r.climate_normals ? t('onboard.normalsBased', { period: r.climate_normals.period }) : t('onboard.normalsMissing')); setFitState('idle'); })
        .catch(() => { if (live) { setFit(null); setFitState('error'); } });
    }, 300);
    return () => { live = false; clearTimeout(timer); };
  }, [isOpen, loc?.lat, loc?.lon, soilType, irrigation, season, npk.ph]);

  useEffect(() => {
    if (!isOpen || !loc) { setSoilEst(null); return; }
    let live = true;
    fetchSoilEstimate(loc.lat, loc.lon).then((e) => live && setSoilEst(e), () => live && setSoilEst(null));
    return () => { live = false; };
  }, [isOpen, loc?.lat, loc?.lon]);

  const districts = useMemo(() => getDistrictsByState(state), [state]);
  if (!isOpen) return null;
  const fitOf = (c: string) => fit?.find((r) => r.crop === c);
  const chosenFit = crop ? fitOf(crop) : undefined;
  const cropName = crop ? cropLabel(t, crop) : '';
  const seasonCrops = new Set((fit || []).map((r) => r.crop));

  const pickDistrict = (d: string) => {
    setDistrict(d);
    const g = getDistrictLatLon(state, d);
    // District centre is approximate; a village or GPS pick is more precise and is kept if already set.
    if (g && (!loc || loc.source === 'district')) setLoc({ lat: g.lat, lon: g.lon, label: `${d} (district centre)`, source: 'district' });
  };

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocError(null);
    setSearching(true);
    try {
      setResults(await searchWeatherLocations(query));
    } catch (err: any) {
      setLocError(err.message);
      setResults(null);
    } finally {
      setSearching(false);
    }
  };

  const pickResult = (r: LocationSearchResult) => {
    setLoc({ lat: r.lat, lon: r.lon, label: [r.name, r.district, r.state].filter(Boolean).join(', '), source: 'village' });
    const st = INDIA_GEO.find((s) => s.name.toLowerCase() === (r.state || '').toLowerCase());
    if (st) setState(st.name);
    if (r.district) setDistrict(r.district);
    setResults(null);
    setQuery('');
  };

  const useGps = () => {
    setLocError(null);
    if (!navigator.geolocation) return setLocError(t('onboard.noGeo'));
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLoc({ lat: +p.coords.latitude.toFixed(5), lon: +p.coords.longitude.toFixed(5), label: t('onboard.currentLoc'), source: 'gps' });
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        setLocError(err.code === err.PERMISSION_DENIED
          ? t('onboard.locDenied')
          : t('onboard.locFailed'));
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  // The first problem in steps 0..upTo, and the step it is on.
  const problem = (upTo: number): [number, string] | null => {
    if (!fullName.trim()) return [0, t('setup.errName', 'Enter your name.')];
    if (!loc) return [0, t('setup.errLoc', 'Set your farm location: search your village, use GPS, or pick your district.')];
    if (upTo < 1) return null;
    if (!crop) return [1, t('setup.errCrop', 'Choose the crop you are growing.')];
    if (sown && !sowingDate) return [1, t('setup.errSowing', 'Enter the sowing date, or choose “Not sown yet”.')];
    return null;
  };

  const next = () => {
    const p = problem(step);
    if (p) { setStep(p[0]); return setError(p[1]); }
    setError(null);
    setStep(step + 1);
  };

  const useSample = async () => {
    setError(null);
    setSaving(true);
    try {
      onComplete?.(await createSampleFarm(initialFarmerId || '', (i18n.language || 'en').split('-')[0]));
    } catch (err: any) {
      setError(err.message || t('setup.errSave', 'Could not save your farm. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  const save = async (e: React.FormEvent | React.MouseEvent, skipRest = false) => {
    e.preventDefault();
    setError(null);
    if (required && step < 2 && !skipRest) return next();
    const p = problem(2);
    if (p) { setStep(p[0]); return setError(p[1]); }
    setSaving(true);
    try {
      const num = (v: string) => (v === '' || v == null ? undefined : Number(v));
      const hasNpk = Object.values(npk).some((v) => v !== '' && v != null);
      const payload: OnboardingPayload = {
        farmer_id: initialFarmerId,
        full_name: fullName.trim(),
        preferred_language: (i18n.language || 'en').split('-')[0],
        farm_name: farmName.trim() || `${district || 'My'} farm`,
        lat: loc.lat,
        lon: loc.lon,
        state: state || undefined,
        district: district || undefined,
        soil_type: soilType || undefined,
        soil_npk: hasNpk ? { n: num(npk.n), p: num(npk.p), k: num(npk.k), ph: num(npk.ph) } : undefined,
        irrigation_type: irrigation || undefined,
        field_size_acres: num(fieldSize),
        crops: [{ crop, variety: variety.trim() || undefined, sowing_date: sown ? sowingDate : undefined, season }],
      };
      const result = await submitOnboarding(payload);
      onComplete?.(result);
    } catch (err: any) {
      setError(err.message || t('setup.errSave', 'Could not save your farm. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  const today = new Date().toISOString().slice(0, 10);
  const STEPS = [t('setup.stepWhere', 'Where'), t('setup.stepCrop', 'Crop'), t('setup.stepSoil', 'Soil and water')];

  return (
    <div className="fixed inset-0 z-50 bg-ink/40 flex items-end sm:items-center justify-center sm:p-6" role="dialog" aria-modal="true" aria-labelledby="farm-title">
      <form onSubmit={save} className="w-full sm:max-w-2xl bg-surface sm:rounded-2xl rounded-t-2xl max-h-[95vh] flex flex-col shadow-xl">
        <header className="px-6 pt-6 pb-4 flex items-start justify-between gap-4 border-b border-line">
          <div>
            <h2 id="farm-title" className="text-2xl font-semibold text-ink">{required ? t('setup.title', 'Set up your farm') : t('setup.editTitle', 'Edit your farm')}</h2>
            <p className="mt-1 text-ink-soft">{t('setup.subtitle', 'Your advice, weather and prices are based on these details.')}</p>
            <ol className="mt-4 flex flex-wrap items-center gap-2" aria-label={t('setup.steps', 'Steps')}>
              {STEPS.map((name, i) => (
                <li key={name}>
                  <button type="button" onClick={() => (i <= step || !required ? setStep(i) : next())}
                    aria-current={i === step ? 'step' : undefined}
                    className={`h-9 pl-1.5 pr-3 rounded-full text-sm flex items-center gap-2 transition-colors ${i === step ? 'bg-brand text-white font-semibold' : i < step ? 'bg-tint text-brand' : 'bg-ash text-ink-soft'}`}>
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs num ${i === step ? 'bg-accent text-brand' : 'bg-surface'}`}>
                      {i < step && required ? <Check size={14} aria-hidden /> : i + 1}
                    </span>
                    {name}{i === 2 && <span className="font-normal opacity-80">({t('setup.optional', 'optional')})</span>}
                  </button>
                </li>
              ))}
            </ol>
          </div>
          {!required && (
            <button type="button" onClick={onClose} aria-label={t('onboard.close')} className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-ink-soft hover:bg-ash">
              <X size={20} />
            </button>
          )}
        </header>

        <div className="overflow-y-auto px-6 py-6 space-y-10">
          {required && step === 0 && (
            <div className="rounded-xl bg-tint px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-ink">{t('setup.sampleHint', 'Just exploring? Open a ready-made sample farm instead.')}</p>
              <button type="button" onClick={useSample} disabled={saving}
                className="h-11 px-4 rounded-full bg-surface text-brand font-semibold border border-brand/30 flex items-center justify-center gap-2 shrink-0 disabled:opacity-60">
                <Sparkles size={16} aria-hidden /> {t('portal.trySample', 'Try with a sample farm')}
              </button>
            </div>
          )}
          <section className="space-y-4" hidden={step !== 0}>
            <h3 className="text-lg font-semibold text-ink">{t('setup.you', 'You')}</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="f-name" className={label}>{t('onboard.yourName')}</label>
                <input id="f-name" className={field} value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" />
              </div>
              <div>
                <label htmlFor="f-farm" className={label}>{t('onboard.farmName')} <span className="text-ink-muted font-normal">{t('onboard.optional')}</span></label>
                <input id="f-farm" className={field} value={farmName} onChange={(e) => setFarmName(e.target.value)} />
              </div>
            </div>
          </section>

          <section className="space-y-4" hidden={step !== 0}>
            <h3 className="text-lg font-semibold text-ink">{t('setup.where', 'Where is the field?')}</h3>
            <div className="rounded-xl bg-ground px-4 py-3 flex items-center gap-3">
              <MapPin size={20} className={loc ? 'text-brand' : 'text-ink-muted'} aria-hidden />
              {loc ? (
                <div className="min-w-0">
                  <p className="font-medium text-ink truncate">{loc.label}</p>
                  <p className="text-sm text-ink-soft num">{loc.lat.toFixed(4)}, {loc.lon.toFixed(4)}{loc.source === 'district' ? ' · approximate' : ''}</p>
                </div>
              ) : (
                <p className="text-ink-soft">{t('onboard.noLoc')}</p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1 flex gap-2">
                <label htmlFor="f-q" className="sr-only">{t('onboard.searchPlace')}</label>
                <input
                  id="f-q"
                  className={field}
                  placeholder={t('onboard.searchPlace')}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); search(e); } }}
                />
                <button type="button" onClick={search} disabled={query.trim().length < 2 || searching}
                  className="h-12 px-4 rounded-xl bg-ash text-ink font-medium hover:bg-tint disabled:opacity-50 flex items-center gap-2">
                  {searching ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                  <span className="sr-only sm:not-sr-only">{t('onboard.search')}</span>
                </button>
              </div>
              <button type="button" onClick={useGps} disabled={locating}
                className="h-12 px-4 rounded-xl border border-line text-ink font-medium hover:bg-ash flex items-center justify-center gap-2">
                {locating ? <Loader2 size={18} className="animate-spin" /> : <Crosshair size={18} />}
                {t('onboard.atField')}
              </button>
            </div>
            {locError && <p role="alert" className="text-sm text-bad">{locError}</p>}
            {results && (
              <ul className="rounded-xl border border-line divide-y divide-line overflow-hidden">
                {results.length === 0 && <li className="px-4 py-3 text-ink-soft">{t('onboard.noPlaces')}</li>}
                {results.map((r, i) => (
                  <li key={`${r.lat}-${r.lon}-${i}`}>
                    <button type="button" onClick={() => pickResult(r)} className="w-full text-left px-4 py-3 hover:bg-ground">
                      <span className="font-medium text-ink">{r.name}</span>
                      <span className="text-ink-soft"> · {[r.district, r.state].filter(Boolean).join(', ')}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="f-state" className={label}>{t('onboard.state')}</label>
                <select id="f-state" className={field} value={state} onChange={(e) => { setState(e.target.value); setDistrict(''); }}>
                  <option value="">{t('onboard.chooseState')}</option>
                  {INDIA_GEO.map((s) => <option key={s.name} value={s.name}>{stateLabel(t, s.name)}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="f-district" className={label}>{t('onboard.district')}</label>
                {districts.length > 0 && !districts.some((d) => d.name === district) && district ? (
                  <input id="f-district" className={field} value={district} onChange={(e) => setDistrict(e.target.value)} />
                ) : (
                  <select id="f-district" className={field} value={district} onChange={(e) => pickDistrict(e.target.value)} disabled={!state}>
                    <option value="">{state ? t('onboard.chooseDistrict') : t('onboard.stateFirst')}</option>
                    {districts.map((d) => <option key={d.name}>{d.name}</option>)}
                  </select>
                )}
              </div>
            </div>
          </section>

          <section className="space-y-4" hidden={step !== 2}>
            <h3 className="text-lg font-semibold text-ink">{t('setup.stepSoil', 'Soil and water')} <span className="text-ink-muted font-normal text-base">{t('onboard.optionalImproves')}</span></h3>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="f-size" className={label}>{t('onboard.fieldSize')}</label>
                <input id="f-size" type="number" min="0" step="0.1" inputMode="decimal" className={`${field} num`} value={fieldSize} onChange={(e) => setFieldSize(e.target.value)} />
              </div>
              <div>
                <label htmlFor="f-soil" className={label}>{t('onboard.soilType')}</label>
                <select id="f-soil" className={field} value={soilType} onChange={(e) => setSoilType(e.target.value)}>
                  <option value="">{t('onboard.notSure')}</option>
                  {[...new Set([soilType, ...SOIL_TYPES].filter(Boolean))].map((s) => <option key={s} value={s}>{soilLabel(s)}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="f-irr" className={label}>{t('onboard.irrigation')}</label>
                <select id="f-irr" className={field} value={irrigation} onChange={(e) => setIrrigation(e.target.value)}>
                  <option value="">{t('onboard.notSure')}</option>
                  {IRRIGATION.map((o) => <option key={o.v} value={o.v}>{t(o.l)}</option>)}
                </select>
              </div>
            </div>
            {soilEst && (
              <div className="rounded-xl bg-ground px-4 py-3 text-sm">
                <p className="text-ink">
                  <span className="font-medium">{t('onboard.soilEst')}</span>{' '}
                  {t('onboard.soilEstBody', { texture: soilEst.texture_class.toLowerCase(), ph: soilEst.ph, clay: soilEst.clay_pct, sand: soilEst.sand_pct })}
                  {soilEst.suggested_soil_type && soilType !== soilEst.suggested_soil_type && (
                    <button type="button" onClick={() => setSoilType(soilEst.suggested_soil_type!)} className="ml-1 text-brand font-medium underline underline-offset-4">
                      {t('onboard.useSoil', { soil: soilLabel(soilEst.suggested_soil_type).split(' (')[0] })}
                    </button>
                  )}
                </p>
                <p className="mt-1 text-ink-muted">{t('onboard.modelled', { source: soilEst.source })}</p>
              </div>
            )}
            <fieldset>
              <legend className={label}>{t('onboard.shc')}</legend>
              <div className="grid grid-cols-4 gap-2">
                {([['n', 'N kg/ha'], ['p', 'P kg/ha'], ['k', 'K kg/ha'], ['ph', 'pH']] as const).map(([k, l]) => (
                  <div key={k}>
                    <label htmlFor={`f-${k}`} className="block text-sm text-ink-soft mb-1">{l}</label>
                    <input id={`f-${k}`} type="number" step="0.1" inputMode="decimal" className={`${field} num px-3`}
                      value={(npk as any)[k]} onChange={(e) => setNpk({ ...npk, [k]: e.target.value })} />
                  </div>
                ))}
              </div>
            </fieldset>
          </section>

          <section className="space-y-4" hidden={step !== 1}>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h3 className="text-lg font-semibold text-ink">{t('onboard.cropSeason')}</h3>
              <div role="radiogroup" aria-label={t('onboard.season')} className="inline-flex rounded-full bg-ash p-1">
                {SEASONS.map((x) => (
                  <button key={x.v} type="button" role="radio" aria-checked={season === x.v} onClick={() => setSeason(x.v)}
                    className={`h-9 px-3 rounded-full text-sm ${season === x.v ? 'bg-surface text-ink font-semibold' : 'text-ink-soft'}`}>
                    {t(x.l).split(' (')[0]}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-sm text-ink-soft">
              {!loc ? t('onboard.fitNeedLoc')
                : fitState === 'loading' ? t('onboard.fitLoading')
                : fitState === 'error' ? t('onboard.fitError')
                : fitNote}
            </p>
            <div role="radiogroup" aria-label={t('onboard.crop')} className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CROPS.map((c) => {
                const f = fitOf(c);
                const offSeason = !!fit && !seasonCrops.has(c);
                return (
                  <button key={c} type="button" role="radio" aria-checked={crop === c} onClick={() => setCrop(c)}
                    className={`min-h-14 px-3 py-2 rounded-xl text-left transition-colors ${crop === c ? 'bg-brand text-white' : 'bg-ash text-ink hover:bg-tint'}`}>
                    <span className="block font-semibold">{t(`crops.${c.toLowerCase()}`, c)}</span>
                    {fit && (
                      <span className={`block text-sm ${crop === c ? 'text-white/85' : offSeason ? 'text-ink-muted' : VERDICT[f!.verdict].cls}`}>
                        {offSeason ? t('setup.offSeason', 'Not a usual crop this season') : t(VERDICT[f!.verdict].label)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            {crop && fit && (chosenFit ? chosenFit.verdict !== 'suitable' : true) && (
              <div role="status" className={`rounded-xl px-4 py-3 ${chosenFit?.verdict === 'unsuitable' || !chosenFit ? 'bg-bad-bg' : 'bg-warn-bg'}`}>
                <p className={`font-semibold ${chosenFit?.verdict === 'unsuitable' || !chosenFit ? 'text-bad' : 'text-warn'}`}>
                  {!chosenFit ? t('onboard.fitOffSeason', { crop: cropName })
                    : chosenFit.verdict === 'unknown' ? t('onboard.fitUnknown', { crop: cropName })
                    : chosenFit.verdict === 'unsuitable' ? t('onboard.fitBad', { crop: cropName }) : t('onboard.fitCare', { crop: cropName })}
                </p>
                {chosenFit && (
                  <ul className="mt-1 text-sm text-ink space-y-0.5">
                    {chosenFit.checks.filter((k) => k.verdict !== 'suitable').map((k) => <li key={k.factor}>{k.detail}</li>)}
                  </ul>
                )}
                <p className="mt-1 text-sm text-ink-soft">{t('onboard.stillSave')}</p>
              </div>
            )}
            {crop && chosenFit?.verdict === 'suitable' && (
              <p className="text-sm text-good">{t('onboard.suits', { crop: cropName })} {chosenFit.checks.map((k) => k.detail).join(' ')}</p>
            )}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="f-variety" className={label}>{t('onboard.variety')} <span className="text-ink-muted font-normal">{t('onboard.optional')}</span></label>
                <input id="f-variety" className={field} value={variety} onChange={(e) => setVariety(e.target.value)} placeholder={t('onboard.varietyPh')} />
              </div>
            </div>
            <div>
              <label htmlFor="f-sown" className={label}>{t('onboard.sowingDate')}</label>
              <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
                <input id="f-sown" type="date" max={today} className={`${field} sm:max-w-xs num`} value={sowingDate}
                  onChange={(e) => setSowingDate(e.target.value)} disabled={!sown} />
                <label className="inline-flex items-center gap-2 text-ink">
                  <input type="checkbox" className="w-5 h-5 accent-[var(--color-brand)]" checked={!sown} onChange={(e) => setSown(!e.target.checked)} />
                  {t('onboard.notSown')}
                </label>
              </div>
              <p className="mt-1.5 text-sm text-ink-muted">{t('onboard.sowingWhy')}</p>
            </div>
          </section>

        </div>

        <footer className="px-6 py-4 border-t border-line flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
          {error && <p role="alert" className="text-sm text-bad sm:mr-auto">{error}</p>}
          {!required && (
            <button type="button" onClick={onClose} className="h-12 px-6 rounded-full text-ink font-medium hover:bg-ash">{t('common.cancel', 'Cancel')}</button>
          )}
          {required && step > 0 && (
            <button type="button" onClick={() => { setError(null); setStep(step - 1); }} className="h-12 px-6 rounded-full text-ink font-medium hover:bg-ash">{t('common.back', 'Back')}</button>
          )}
          {required && step === 1 && (
            <button type="button" onClick={(e) => save(e, true)} disabled={saving} className="h-12 px-6 rounded-full border border-line text-ink font-medium hover:bg-ash">
              {t('setup.skipSave', 'Skip soil, save')}
            </button>
          )}
          <button type="submit" disabled={saving}
            className="h-12 px-8 rounded-full bg-brand text-white font-semibold hover:bg-brand-dark disabled:opacity-60 flex items-center justify-center gap-2">
            {saving && <Loader2 size={18} className="animate-spin" />}
            {saving ? t('setup.saving', 'Saving…') : required && step < 2 ? t('common.next', 'Next') : t('setup.save', 'Save farm')}
          </button>
        </footer>
      </form>
    </div>
  );
};
