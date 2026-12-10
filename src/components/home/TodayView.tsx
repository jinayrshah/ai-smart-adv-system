import React, { useEffect, useState } from 'react';
import { ArrowRight, Bug, CloudRain, Droplets, MessageCircle, Pencil, RefreshCw, Snowflake, Thermometer, TrendingDown, TrendingUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import i18n from '../../i18n';
import { soilLabel, stateLabel } from '../../i18n/labels';
import type { TFunction } from 'i18next';
import { HowWeKnow } from '../common/HowWeKnow';
import { Skeleton } from '../common/Skeleton';
import type { FarmerProfileView } from '../../lib/farmerProfile';
import { formatIsoDate } from '../../lib/farmerProfile';
import {
  fetchAgrometBulletin, fetchCropStages, fetchFarmDiagnostic, type AgrometBulletin,
  type AgronomyDiagnosticResponse, type CropStageNorm, type FarmAlert,
} from '../../lib/api/advisory';
import { fetchWeatherSummary, type WeatherSummaryResponse } from '../../lib/api/weather';
import { fetchLatestPrices, type LatestPriceRecord } from '../../services/marketApi';

type Async<T> = { data: T | null; error: string | null; loading: boolean };

function useAsync<T>(fn: (() => Promise<T>) | null, deps: unknown[]): Async<T> {
  const [s, set] = useState<Async<T>>({ data: null, error: null, loading: !!fn });
  useEffect(() => {
    if (!fn) return set({ data: null, error: null, loading: false });
    let live = true;
    set((p) => ({ ...p, loading: true, error: null }));
    fn().then(
      (data) => live && set({ data, error: null, loading: false }),
      (e) => live && set({ data: null, error: e?.message || i18n.t('today.unavailable'), loading: false }),
    );
    return () => { live = false; };
  }, deps);
  return s;
}

const ACTION_TONE: Record<string, string> = {
  irrigate_now: 'text-bad',
  wait_for_rain: 'text-sky-ink',
  no_irrigation_needed: 'text-good',
  monitor: 'text-warn',
};
const actionTitle = (t: TFunction, a: string) => ({
  irrigate_now: t('today.irrigateNow', 'Irrigate now'),
  wait_for_rain: t('today.waitForRain', 'Hold irrigation, rain is expected'),
  no_irrigation_needed: t('today.noIrrigation', 'No irrigation needed'),
  monitor: t('today.monitor', 'Check soil moisture'),
} as Record<string, string>)[a];

const inr = (n: number | null | undefined) => (n == null ? '–' : `₹${Math.round(n).toLocaleString('en-IN')}`);
const mm = (n: number | null | undefined) => (n == null ? '–' : `${n.toFixed(0)} mm`);

function Panel({ title, action, children, className = '' }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`bg-surface rounded-2xl p-5 sm:p-6 ${className}`}>
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Muted({ children }: { children: React.ReactNode }) {
  return <p className="text-ink-soft">{children}</p>;
}

/** An empty or failed card: say what is missing and give one thing to do about it. */
function Empty({ text, actionLabel, onAction }: { text: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <div>
      <p className="text-ink-soft">{text}</p>
      {actionLabel && onAction && (
        <button onClick={onAction} className="mt-3 h-11 px-4 rounded-full bg-ash text-ink font-medium hover:bg-tint inline-flex items-center gap-2">
          <RefreshCw size={16} aria-hidden /> {actionLabel}
        </button>
      )}
    </div>
  );
}

/** The season as a line: sowing on the left, the crop's stages, a marker at today. */
function SeasonLine({ stages, current }: { stages: CropStageNorm[]; current: AgronomyDiagnosticResponse['stage'] }) {
  const total = stages[stages.length - 1]?.gdd_cumulative_at_stage_end || 0;
  const pctOf = (g: number) => (total ? Math.min(100, (g / total) * 100) : 0);
  let todayPct: number;
  if (current.cumulative_gdd != null && total) {
    todayPct = pctOf(current.cumulative_gdd);
  } else {
    // Calendar fallback: no heat units, so place today inside the current stage's own segment.
    const i = stages.findIndex((s) => s.stage_order === current.stage_order);
    const start = i > 0 ? pctOf(stages[i - 1].gdd_cumulative_at_stage_end) : 0;
    const end = i >= 0 ? pctOf(stages[i].gdd_cumulative_at_stage_end) : 0;
    todayPct = start + ((current.stage_progress_pct ?? 50) / 100) * (end - start);
  }
  let prev = 0;
  return (
    <div>
      <div className="relative h-3 rounded-full bg-ash overflow-hidden" aria-hidden>
        <div className="absolute inset-y-0 left-0 bg-brand" style={{ width: `${todayPct}%` }} />
        {stages.slice(0, -1).map((s) => (
          <span key={s.stage_order} className="absolute inset-y-0 w-0.5 bg-surface" style={{ left: `${pctOf(s.gdd_cumulative_at_stage_end)}%` }} />
        ))}
      </div>
      <ol className="mt-3 hidden md:grid gap-1" style={{ gridTemplateColumns: stages.map((s) => {
        const w = Math.max(6, pctOf(s.gdd_cumulative_at_stage_end) - prev); prev = pctOf(s.gdd_cumulative_at_stage_end); return `${w}fr`;
      }).join(' ') }}>
        {stages.map((s) => {
          const isNow = s.stage_order === current.stage_order;
          return (
            <li key={s.stage_order} className={`text-sm leading-tight ${isNow ? 'text-ink font-semibold' : 'text-ink-muted'}`}>
              <span className="sr-only">{isNow ? `${i18n.t('today.currentStage')} ` : ''}</span>{s.stage_name}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

interface Props {
  farmView: FarmerProfileView;
  onAsk: (question?: string) => void;
  onEditFarm: () => void;
  onOpen: (tab: 'priceTrends' | 'weather') => void;
}

const ALERT_TONE: Record<FarmAlert['severity'], string> = {
  danger: 'bg-bad-bg text-bad',
  warn: 'bg-warn-bg text-warn',
  info: 'bg-sky text-sky-ink',
};

function alertIcon(a: FarmAlert) {
  if (a.kind === 'pest') return Bug;
  if (a.kind === 'price') return a.code === 'priceDown' ? TrendingDown : TrendingUp;
  if (a.code === 'heat') return Thermometer;
  if (a.code === 'frost') return Snowflake;
  return CloudRain;
}

/** Up to three alerts at the top of Today, most severe first. */
function AlertList({ alerts, onAsk }: { alerts: FarmAlert[]; onAsk: (q?: string) => void }) {
  const { t } = useTranslation();
  return (
    <section aria-label={t('today.alerts', 'Alerts')} className="space-y-2">
      {alerts.map((a) => {
        const Icon = alertIcon(a);
        const p = { ...a.params, date: a.params?.date ? new Date(`${String(a.params.date).slice(0, 10)}T00:00:00`).toLocaleDateString(i18n.language, { weekday: 'short', day: 'numeric', month: 'short' }) : '' };
        return (
          <div key={a.code} role={a.severity === 'danger' ? 'alert' : undefined} className={`rounded-2xl px-4 py-3 sm:px-5 flex gap-3 ${ALERT_TONE[a.severity]}`}>
            <Icon size={22} className="shrink-0 mt-0.5" aria-hidden />
            <div className="min-w-0">
              <p className="font-semibold">{t(`alert.${a.code}.title`, { ...p, defaultValue: a.title })}</p>
              <p className="mt-0.5 text-ink">{t(`alert.${a.code}.message`, { ...p, defaultValue: a.message })}</p>
              <p className="mt-1 text-sm opacity-80 flex flex-wrap gap-x-3">
                <span>{a.source}</span>
                {a.kind !== 'price' && (
                  <button onClick={() => onAsk(t('today.alertQuestion', { alert: t(`alert.${a.code}.title`, { ...p, defaultValue: a.title }), defaultValue: '{{alert}}: what should I do on my farm this week?' }))} className="underline underline-offset-4 font-medium">{t('today.askMore', 'Ask what to do')}</button>
                )}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}

export const TodayView: React.FC<Props> = ({ farmView, onAsk, onEditFarm, onOpen }) => {
  const { t } = useTranslation();
  const farm = farmView.farm!;
  const crop = farmView.crop;
  const cropName = crop ? t(`crops.${crop.name.toLowerCase()}`, crop.name) : '';
  const [q, setQ] = useState('');
  const [reload, setReload] = useState(0);

  const diag = useAsync(
    farm.id != null && crop?.sowingDate ? () => fetchFarmDiagnostic(String(farm.id), crop.id != null ? String(crop.id) : undefined) : null,
    [farm.id, crop?.id, crop?.sowingDate, reload],
  );
  const stages = useAsync(crop ? () => fetchCropStages(crop.name) : null, [crop?.name]);
  const weather = useAsync<WeatherSummaryResponse>(
    farm.lat != null && farm.lon != null ? () => fetchWeatherSummary({ lat: farm.lat!, lon: farm.lon! }) : null,
    [farm.lat, farm.lon, reload],
  );
  const prices = useAsync<LatestPriceRecord[]>(
    crop ? () => fetchLatestPrices(crop.name, farm.state || undefined, undefined, undefined, 20).then((r) => r.records) : null,
    [crop?.name, farm.state, reload],
  );

  const imd = useAsync<AgrometBulletin | null>(
    farm.district ? () => fetchAgrometBulletin(farm.district!, crop?.name) : null,
    [farm.district, crop?.name],
  );
  const retry = () => setReload((n) => n + 1);
  const d = diag.data;
  const ir = d?.irrigation;
  const action = ir?.action && ACTION_TONE[ir.action] ? ir.action : undefined;
  const next3 = (weather.data?.days || []).filter((x) => x.phase !== 'past').slice(0, 3);
  const rain3 = next3.reduce((s, x) => s + (x.precip_mm || 0), 0);
  const nearest = (prices.data || []).filter((r) => r.modal_price != null)
    .sort((a, b) => (a.district === farm.district ? -1 : 0) - (b.district === farm.district ? -1 : 0) || b.arrival_date.localeCompare(a.arrival_date))[0];

  return (
    <div className="space-y-4 pb-28 lg:pb-8">
      <section className="pt-2 pb-4" data-coach="stage">
        <p className="text-ink-soft">{farm.name}{farm.district ? ` · ${farm.district}${farm.state ? `, ${stateLabel(t, farm.state)}` : ''}` : ''}</p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1 className="text-3xl sm:text-4xl font-semibold text-ink">
            {crop ? `${cropName}${d ? `, ${d.stage.stage_name.toLowerCase()}` : ''}` : t('today.noCrop', 'No crop added')}
          </h1>
          {d && <span className="text-lg text-ink-soft num">{t('today.day', 'day {{n}}', { n: d.stage.days_since_sowing })}</span>}
        </div>
        {!crop?.sowingDate && (
          <p className="mt-3 text-ink-soft">
            {t('today.needSowing', 'Add your sowing date to see the crop stage and water advice.')}{' '}
            <button onClick={onEditFarm} className="text-brand font-medium underline underline-offset-4">{t('today.addSowing', 'Add sowing date')}</button>
          </p>
        )}
        {crop?.sowingDate && diag.loading && !d && <div className="mt-3 skeleton h-5 w-48" />}
      </section>

      {d && stages.data && stages.data.length > 1 && (
        <section className="bg-surface rounded-2xl p-5 sm:p-6">
          <SeasonLine stages={stages.data} current={d.stage} />
          <p className="mt-4 text-sm text-ink-soft">
            {t('today.sown', 'Sown {{date}}.', { date: formatIsoDate(crop?.sowingDate) })}
            {d.stage.next_stage_name ? ` ${t('today.next', 'Next: {{stage}}.', { stage: d.stage.next_stage_name })}` : ''}
          </p>
          <HowWeKnow
            title={t('know.stageTitle', 'Crop stage')}
            method={d.stage.method === 'calendar_fallback'
              ? t('know.stageCalendar', 'Weather readings for heat units were not available, so the stage is estimated from the days since sowing and the typical length of each stage.')
              : t('know.stageGdd', 'Plants develop with heat, not with calendar days. We add up the daily heat above the crop’s base temperature (growing degree-days) from your sowing date, using the weather at your field, and compare it with the heat each stage needs.')}
            facts={[
              [t('know.sowingDate', 'Sowing date'), formatIsoDate(crop?.sowingDate)],
              [t('know.daysSince', 'Days since sowing'), d.stage.days_since_sowing],
              ...(d.stage.cumulative_gdd != null ? [[t('know.gdd', 'Heat units so far (GDD)'), `${Math.round(d.stage.cumulative_gdd)} °C·day`] as [string, React.ReactNode]] : []),
              ...(d.stage.gdd_remaining_in_stage != null ? [[t('know.gddLeft', 'Heat units left in this stage'), `${Math.round(d.stage.gdd_remaining_in_stage)} °C·day`] as [string, React.ReactNode]] : []),
              ...(d.stage.weather_coverage_pct != null ? [[t('know.coverage', 'Days with weather data'), `${Math.round(d.stage.weather_coverage_pct)}%`] as [string, React.ReactNode]] : []),
            ]}
            source={d.stage.source}
          />
        </section>
      )}

      {!!d?.alerts?.length && <AlertList alerts={d.alerts} onAsk={onAsk} />}

      <form
        data-coach="ask"
        onSubmit={(e) => { e.preventDefault(); onAsk(q.trim() || undefined); setQ(''); }}
        className="bg-brand rounded-2xl p-5 sm:p-6 text-white"
      >
        <label htmlFor="today-ask" className="text-lg font-semibold">{t('today.askAbout', 'Ask about your {{crop}}', { crop: cropName.toLowerCase() || t('today.crop', 'crop') })}</label>
        <div className="mt-3 flex gap-2">
          <input id="today-ask" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder={t('today.askPlaceholder', 'e.g. Should I spray this week?')}
            className="flex-1 min-w-0 h-12 rounded-xl px-4 text-base bg-white text-ink border-0" />
          <button type="submit" className="h-12 px-5 rounded-xl bg-accent text-brand font-semibold flex items-center gap-2 shrink-0">
            <MessageCircle size={18} aria-hidden /> {t('today.ask', 'Ask')}
          </button>
        </div>
        <p className="mt-2 text-sm text-white/75">{t('today.photoHint', 'You can also send a photo of a sick leaf in the Advisor.')}</p>
      </form>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Panel title={t('today.water', 'Water')}>
          {!crop?.sowingDate ? <Muted>{t('today.needsSowing', 'Needs the sowing date.')}</Muted>
            : diag.loading ? <Skeleton />
            : diag.error ? <Empty text={t('today.waterError', 'Water advice could not load. Check your connection and try again.')} actionLabel={t('common.retry', 'Retry')} onAction={retry} />
            : d && ir && (
              <div>
                {action ? <p className={`text-2xl font-semibold ${ACTION_TONE[action]}`}>{actionTitle(t, action)}</p>
                  : <p className="text-2xl font-semibold text-ink-soft">{t('today.notEnough', 'Not enough data to advise')}</p>}
                <p className="mt-2 text-ink">{ir.recommendation}</p>
                {ir.data_available !== false && (
                  <dl className="mt-4 grid grid-cols-2 gap-3 num">
                    <div><dt className="text-sm text-ink-soft">{t('today.waterUse', 'Crop water use, 7 days')}</dt><dd className="text-lg font-semibold">{mm(ir.etc_7d_mm)}</dd></div>
                    <div><dt className="text-sm text-ink-soft">{t('today.rain7', 'Rain, last 7 days')}</dt><dd className="text-lg font-semibold">{mm(ir.rain_7d_mm)}</dd></div>
                  </dl>
                )}
                <HowWeKnow
                  title={t('know.waterTitle', 'Water advice')}
                  method={t('know.waterMethod', 'A daily soil water balance (FAO-56): the crop uses water at a rate set by the weather and its growth stage, rain refills the soil, and we advise irrigation before the root zone dries past the point where the crop is stressed. Rain forecast for the next 3 days is taken into account.')}
                  facts={[
                    [t('know.stage', 'Stage'), `${ir.stage_name} (Kc ${ir.kc})`],
                    [t('know.etc7', 'Crop water use, last 7 days'), mm(ir.etc_7d_mm)],
                    [t('know.rain7', 'Rain, last 7 days'), mm(ir.rain_7d_mm)],
                    ...(ir.root_zone_depletion_mm != null ? [[t('know.depletion', 'Water used from the root zone'), t('today.xOfY', { x: mm(ir.root_zone_depletion_mm), y: mm(ir.taw_mm) })] as [string, React.ReactNode]] : []),
                    ...(ir.forecast_rain_3d_mm != null ? [[t('know.forecast3', 'Rain forecast, next 3 days'), mm(ir.forecast_rain_3d_mm)] as [string, React.ReactNode]] : []),
                    ...(ir.days_to_stress != null ? [[t('know.stress', 'Days until the crop is stressed'), ir.days_to_stress] as [string, React.ReactNode]] : []),
                    [t('know.confidence', 'Confidence'), t(`know.conf_${ir.confidence}`, ir.confidence)],
                  ]}
                  source={ir.source}
                />
              </div>
            )}
        </Panel>

        <Panel title={t('common.weather', 'Weather')} action={<button onClick={() => onOpen('weather')} className="h-11 -my-3 text-sm text-brand font-medium flex items-center gap-1">{t('today.sevenDays', '7 days')} <ArrowRight size={14} /></button>}>
          {weather.loading ? <Skeleton />
            : weather.error ? <Empty text={t('today.weatherError', 'Weather could not load. Check your connection and try again.')} actionLabel={t('common.retry', 'Retry')} onAction={retry} />
            : weather.data && (
              <div>
                <p className="text-2xl font-semibold text-ink num">
                  {weather.data.current?.temp_c != null ? t('today.tempNow', '{{temp}}°C now', { temp: Math.round(weather.data.current.temp_c) }) : t('today.noReading', 'No reading yet')}
                </p>
                {next3.length ? (
                  <p className="mt-2 text-ink flex items-center gap-2">
                    <Droplets size={18} className="text-sky-ink" aria-hidden />
                    {rain3 >= 1 ? t('today.rainExpected', '{{mm}} mm rain expected in the next 3 days', { mm: rain3.toFixed(0) }) : t('today.noRain', 'No rain expected in the next 3 days')}
                  </p>
                ) : (
                  <Empty text={t('today.forecastPending', 'The forecast for your field loads about a minute after setup.')} actionLabel={t('common.refresh', 'Refresh')} onAction={retry} />
                )}
                {d?.climate && (
                  <p className="mt-2 text-ink-soft">
                    {d.climate.verdict === 'suitable' ? t('today.tempsSuit', 'Temperatures suit this stage.') : d.climate.notes || t('today.tempsVerdict', 'Conditions are {{v}} for this stage.', { v: d.climate.verdict })}
                  </p>
                )}
                {weather.data.stale && <p className="mt-2 text-sm text-warn">{t('today.stale', 'Last updated {{date}}; newer data is not available yet.', { date: formatIsoDate(weather.data.as_of) })}</p>}
                {next3.length > 0 && (
                  <HowWeKnow
                    title={t('know.weatherTitle', 'Weather at your field')}
                    method={t('know.weatherMethod', 'We combine several forecast sources for your field’s location and check them against each other. When they disagree, the card says so and confidence drops.')}
                    facts={[
                      [t('know.location', 'Location'), `${weather.data.location.name || farm.district || ''} (${farm.lat?.toFixed(2)}, ${farm.lon?.toFixed(2)})`],
                      [t('know.mainSource', 'Main source'), next3[0].primary_source],
                      [t('know.checkedWith', 'Checked against'), next3[0].validators.join(', ') || '–'],
                      [t('know.updated', 'Updated'), formatIsoDate(weather.data.as_of)],
                    ]}
                  />
                )}
              </div>
            )}
        </Panel>

        <Panel title={t('today.priceTitle', '{{crop}} price', { crop: cropName || t('today.cropCap', 'Crop') })} action={<button onClick={() => onOpen('priceTrends')} className="h-11 -my-3 text-sm text-brand font-medium flex items-center gap-1">{t('today.trends', 'Trends')} <ArrowRight size={14} /></button>}>
          {prices.loading ? <Skeleton />
            : prices.error ? <Empty text={t('today.pricesError', 'Prices could not load. Check your connection and try again.')} actionLabel={t('common.retry', 'Retry')} onAction={retry} />
            : nearest ? (
              <div>
                <p className="text-2xl font-semibold text-ink num">{inr(nearest.modal_price)} <span className="text-base font-normal text-ink-soft">{t('today.perQuintal', 'per quintal')}</span></p>
                <p className="mt-2 text-ink">{nearest.market}{nearest.district ? `, ${nearest.district}` : ''}</p>
                <p className="mt-1 text-sm text-ink-soft num">{t('today.range', 'Range {{min}}–{{max}} · reported {{date}}', { min: inr(nearest.min_price), max: inr(nearest.max_price), date: formatIsoDate(nearest.arrival_date) })}</p>
                <HowWeKnow
                  title={t('know.priceTitle', 'Mandi price')}
                  method={t('know.priceMethod', 'The modal price is the rate at which most of the crop traded that day, as reported by the mandi to the government’s market portal. We show the latest report from a mandi in your district when there is one, otherwise the latest in your state.')}
                  facts={[
                    [t('know.mandi', 'Mandi'), `${nearest.market}${nearest.district ? `, ${nearest.district}` : ''}`],
                    [t('know.variety', 'Variety'), nearest.variety || '–'],
                    [t('know.reported', 'Reported on'), formatIsoDate(nearest.arrival_date)],
                    [t('know.range', 'Min–max'), `${inr(nearest.min_price)}–${inr(nearest.max_price)}`],
                  ]}
                  source={nearest.source}
                />
              </div>
            ) : (
              <div>
                <p className="text-ink-soft">{t('today.noPrices', 'No recent {{crop}} prices reported in {{state}}.', { crop: cropName.toLowerCase(), state: (farm.state && stateLabel(t, farm.state)) || t('today.yourState', 'your state') })}</p>
                <button onClick={() => onOpen('priceTrends')} className="mt-3 h-11 px-4 rounded-full bg-ash text-ink font-medium hover:bg-tint inline-flex items-center gap-2">
                  {t('today.pickMandi', 'Pick a nearby mandi')} <ArrowRight size={16} aria-hidden />
                </button>
              </div>
            )}
        </Panel>

        {imd.data && (
          <section className="bg-surface rounded-2xl p-5 sm:p-6 md:col-span-2">
            <div className="flex items-baseline justify-between gap-4 mb-3">
              <h2 className="text-lg font-semibold text-ink">{t('today.imdTitle', 'This week’s IMD advice for {{district}}', { district: imd.data.district })}</h2>
              <a href={imd.data.source_url} target="_blank" rel="noreferrer" className="text-sm text-brand font-medium shrink-0">{t('today.bulletin', 'Bulletin')}</a>
            </div>
            <ul className="space-y-2 text-ink">
              {imd.data.passages.slice(0, 3).map((p, i) => <li key={i} className="line-clamp-4">{p}</li>)}
            </ul>
            <p className="mt-3 text-sm text-ink-soft">{t('today.imdSource', 'India Meteorological Department agromet bulletin')}{imd.data.published_on ? `, ${formatIsoDate(imd.data.published_on)}` : ''}.</p>
          </section>
        )}

        <Panel title={t('today.soil', 'Soil')} action={<button onClick={onEditFarm} className="h-11 -my-3 text-sm text-brand font-medium flex items-center gap-1"><Pencil size={14} /> {t('today.edit', 'Edit')}</button>}>
          {d && d.soil_flags.length > 0 ? (
            <ul className="space-y-2">
              {d.soil_flags.slice(0, 3).map((f, i) => <li key={i} className="text-ink">{f.notes || f.flag_type.replace(/_/g, ' ')}</li>)}
            </ul>
          ) : farm.soilType ? (
            <p className="text-ink">{soilLabel(t, farm.soilType)}{d ? ` · ${t('today.soilOk', 'no problems flagged for this crop.')}` : ''}</p>
          ) : (
            <Muted>{t('today.soilEmpty', 'Add your soil type or Soil Health Card values for soil checks.')}</Muted>
          )}
        </Panel>
      </div>
    </div>
  );
};
