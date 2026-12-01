import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Satellite,
  MoveHorizontal,
  Waves,
  AlertTriangle,
  BellRing,
  TrendingUp,
  ArrowRight as ArrowStable,
  ShieldCheck,
  Sparkles,
  Clock,
  MapPin,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { PhotoUploadWidget, UploadedMediaItem } from './PhotoUploadWidget';

interface SatelliteViewProps {
  onBack: () => void;
  riverPhotos?: UploadedMediaItem[];
  onRiverPhotosChange?: React.Dispatch<React.SetStateAction<UploadedMediaItem[]>>;
}

const BEFORE_FLOOD_IMG = '/src/assets/images/isro_chennai_dec1_before_1796104531627.jpg';
const AFTER_FLOOD_IMG = '/src/assets/images/isro_chennai_dec3_after_1796104531243.jpg';

const RED_HOTSPOTS = [
  { id: 'rz-1', label: 'Velachery Lake Overflow', x: 52, y: 66, severity: '85% Full' },
  { id: 'rz-2', label: 'Adyar Estuary Surge', x: 56, y: 49, severity: '4.8m' },
  { id: 'rz-3', label: 'Pallikaranai Marsh', x: 60, y: 74, severity: 'Critical' },
  { id: 'rz-4', label: 'Saidapet Crossing', x: 42, y: 54, severity: 'Submerged' },
];

interface WaterBodyCard {
  id: string;
  name: string;
  nameTa: string;
  levelText: string;
  statusLabel: string;
  trendText: string;
  alertNote?: string;
  fillPct: number;
  tone: 'red' | 'orange' | 'green';
}

const WATER_LEVELS: WaterBodyCard[] = [
  {
    id: 'wb-adyar',
    name: 'Adyar River',
    nameTa: 'அடையாறு ஆறு',
    levelText: '4.8m',
    statusLabel: 'DANGER RED',
    trendText: 'Rising ↑',
    alertNote: 'Alert: 0.2m to overflow',
    fillPct: 92,
    tone: 'red',
  },
  {
    id: 'wb-cooum',
    name: 'Cooum River',
    nameTa: 'கூவம் ஆறு',
    levelText: '3.2m',
    statusLabel: 'WARNING ORANGE',
    trendText: 'Stable →',
    fillPct: 68,
    tone: 'orange',
  },
  {
    id: 'wb-velachery',
    name: 'Velachery Lake',
    nameTa: 'வேளச்சேரி ஏரி',
    levelText: '95% Full',
    statusLabel: 'DANGER RED',
    trendText: 'Overflow!',
    alertNote: 'Spilling into 3 nearby streets',
    fillPct: 95,
    tone: 'red',
  },
  {
    id: 'wb-chembarambakkam',
    name: 'Chembarambakkam Lake',
    nameTa: 'செம்பரம்பாக்கம் ஏரி',
    levelText: '78% Full',
    statusLabel: 'SAFE GREEN',
    trendText: 'Controlled',
    fillPct: 78,
    tone: 'green',
  },
];

export const SatelliteView: React.FC<SatelliteViewProps> = ({
  onBack,
  riverPhotos: externalRiverPhotos,
  onRiverPhotosChange,
}) => {
  const { t } = useLanguage();
  const [sliderPct, setSliderPct] = useState<number>(48);
  const [selectedHotspot, setSelectedHotspot] = useState(RED_HOTSPOTS[0]);
  const [animateBars, setAnimateBars] = useState<boolean>(false);
  const [selectedWaterBody, setSelectedWaterBody] = useState<string>('Adyar River level');
  const [localRiverPhotos, setLocalRiverPhotos] = useState<UploadedMediaItem[]>([]);
  const riverPhotos = externalRiverPhotos ?? localRiverPhotos;
  const setRiverPhotos = onRiverPhotosChange ?? setLocalRiverPhotos;
  const [imgErr, setImgErr] = useState<{ before: boolean; after: boolean }>({
    before: false,
    after: false,
  });

  useEffect(() => {
    const timer = window.setTimeout(() => setAnimateBars(true), 90);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#0E1734] border border-white/10 hover:border-white/25 flex items-center justify-center text-slate-200 cursor-pointer transition-colors"
            aria-label="Back to Home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
              <Satellite className="w-6 h-6 text-sky-400 shrink-0" />
              {t('ISRO Cartosat-3 - Live Satellite Analysis', 'ISRO கார்டோசாட்-3 - நேரடி செயற்கைக்கோள் ஆய்வு')}
            </h1>
            <p className="text-sm text-slate-300">
              {t(
                'High-resolution Chennai flood extent detection & river/lake hydrology levels.',
                'சென்னை வெள்ளப் பரவல் கண்டறிதல் மற்றும் ஆறு / ஏரி நீர்மட்ட கண்காணிப்பு.'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Section 1: Satellite Before / After Comparison + Pulsing Red Zones */}
      <section className="rounded-3xl bg-[#0D1631] border border-indigo-400/25 p-5 sm:p-6 space-y-5 shadow-xl shadow-black/40">
        {/* AI Analysis Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-red-500/15 via-[#1A133B] to-[#0E1B3D] border border-red-400/40 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-85" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
            </span>
            <p className="text-xs sm:text-sm font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-300 shrink-0" />
              <span>AI Analysis: Velachery lake full, water spreading to 3 streets</span>
            </p>
          </div>
          <span className="text-xs font-mono text-sky-300">Cartosat-3 · EOS-04 SAR</span>
        </div>

        {/* Interactive Satellite Before Flood / After Flood Slider */}
        <div className="relative w-full aspect-[16/9] max-h-[440px] rounded-2xl overflow-hidden border border-white/15 bg-[#060B1A] select-none">
          {/* AFTER FLOOD */}
          {!imgErr.after ? (
            <img
              src={AFTER_FLOOD_IMG}
              alt="Chennai satellite view after flood"
              referrerPolicy="no-referrer"
              onError={() => setImgErr((p) => ({ ...p, after: true }))}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#081A3D] to-[#0E2B5C] flex items-center justify-center text-xs text-sky-300">
              After Flood Satellite Layer
            </div>
          )}

          {/* BEFORE FLOOD */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
          >
            {!imgErr.before ? (
              <img
                src={BEFORE_FLOOD_IMG}
                alt="Chennai satellite view before flood"
                referrerPolicy="no-referrer"
                onError={() => setImgErr((p) => ({ ...p, before: true }))}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#122238] to-[#1A2F48] flex items-center justify-center text-xs text-slate-300">
                Before Flood Satellite Layer
              </div>
            )}
          </div>

          {/* Pulsing Red Zones Overlay */}
          <div className="absolute inset-0 z-20 pointer-events-none">
            {RED_HOTSPOTS.map((spot) => {
              const isSelected = selectedHotspot.id === spot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => setSelectedHotspot(spot)}
                  style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus-visible:outline-none"
                  aria-label={`${spot.label} (${spot.severity})`}
                >
                  <span className="relative flex h-8 w-8 items-center justify-center">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                    <span
                      className={`relative inline-flex rounded-full h-4 w-4 border-2 border-white shadow-lg transition-transform ${
                        isSelected ? 'bg-red-500 scale-125' : 'bg-red-600'
                      }`}
                    />
                  </span>
                  <span className="mt-0.5 hidden sm:inline-block rounded-md bg-black/80 border border-red-400/50 px-2 py-0.5 text-[10px] font-semibold text-white whitespace-nowrap">
                    {spot.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Corner Labels */}
          <div className="pointer-events-none absolute top-3 left-3 z-20 rounded-lg bg-black/80 border border-white/15 px-3 py-1.5 text-xs font-bold text-white">
            {t('Before Flood', 'வெள்ளத்திற்கு முன்')}
          </div>
          <div className="pointer-events-none absolute top-3 right-3 z-20 rounded-lg bg-red-950/85 border border-red-400/50 px-3 py-1.5 text-xs font-bold text-red-200">
            {t('After Flood', 'வெள்ளத்திற்குப் பின்')}
          </div>

          {/* Divider Handle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 bg-white shadow-[0_0_12px_rgba(239,68,68,0.9)]"
            style={{ left: `${sliderPct}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] border-2 border-white shadow-xl flex items-center justify-center text-white">
              <MoveHorizontal className="w-4 h-4" />
            </div>
          </div>

          {/* Draggable Range Input */}
          <input
            type="range"
            min={5}
            max={95}
            value={sliderPct}
            onChange={(e) => setSliderPct(Number(e.target.value))}
            aria-label="Before Flood / After Flood satellite comparison slider"
            className="absolute inset-0 z-10 w-full h-full opacity-0 cursor-ew-resize"
          />
        </div>

        {/* Slider Quick Controls + Selected Red Zone Readout */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-slate-400">Before Flood / After Flood:</span>
            <button
              type="button"
              onClick={() => setSliderPct(85)}
              className="min-h-[34px] px-3 rounded-lg bg-[#070D1F] hover:bg-white/10 border border-white/10 text-white cursor-pointer"
            >
              Before
            </button>
            <button
              type="button"
              onClick={() => setSliderPct(50)}
              className="min-h-[34px] px-3 rounded-lg bg-[#070D1F] hover:bg-white/10 border border-white/10 text-white cursor-pointer"
            >
              50%
            </button>
            <button
              type="button"
              onClick={() => setSliderPct(15)}
              className="min-h-[34px] px-3 rounded-lg bg-[#070D1F] hover:bg-white/10 border border-white/10 text-red-300 cursor-pointer"
            >
              After
            </button>
          </div>

          <div className="flex items-center gap-2 text-red-300 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
            <span>
              Red Zone: <strong className="text-white">{selectedHotspot.label}</strong> ({selectedHotspot.severity})
            </span>
          </div>
        </div>

        {/* 4 Satellite Analysis Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="rounded-2xl bg-[#070D1F] border border-sky-400/25 p-4 space-y-1">
            <p className="text-xs text-slate-400">Water Coverage</p>
            <p className="font-display text-xl sm:text-2xl font-extrabold text-sky-300">
              42% Increased
            </p>
          </div>

          <div className="rounded-2xl bg-[#070D1F] border border-red-500/35 p-4 space-y-1">
            <p className="text-xs text-slate-400">Velachery Lake Overflow</p>
            <p className="font-display text-xl sm:text-2xl font-extrabold text-red-400 font-mono tabular-nums">
              85%
            </p>
          </div>

          <div className="rounded-2xl bg-[#070D1F] border border-violet-400/25 p-4 space-y-1">
            <p className="text-xs text-slate-400">Flood Area</p>
            <p className="font-display text-xl sm:text-2xl font-extrabold text-violet-300 font-mono tabular-nums">
              18.5 sq km
            </p>
          </div>

          <div className="rounded-2xl bg-[#070D1F] border border-amber-400/30 p-4 space-y-1">
            <p className="text-xs text-slate-400">Houses Under Water</p>
            <p className="font-display text-xl sm:text-2xl font-extrabold text-amber-300 font-mono tabular-nums">
              1,240
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: River & Lake Live Level Monitoring */}
      <section aria-labelledby="river-lake-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="river-lake-heading" className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5">
            <Waves className="w-5 h-5 text-sky-400" />
            {t('River & Lake Live Level', 'ஆறு & ஏரி நேரடி நீர்மட்டம்')}
          </h2>
          <span className="text-xs text-slate-400">
            {t('Continuous ultrasonic & SAR gauge telemetry', 'தொடர் நீர்மட்ட சென்சார் கண்காணிப்பு')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {WATER_LEVELS.map((wb) => {
            const isDanger = wb.tone === 'red';
            const isWarn = wb.tone === 'orange';

            const palette = isDanger
              ? {
                  border: 'border-red-500/45',
                  badge: 'bg-red-500/15 text-red-400 border-red-500/40',
                  bar: 'from-rose-600 to-red-400',
                  waveColor: '#EF4444',
                }
              : isWarn
              ? {
                  border: 'border-orange-400/45',
                  badge: 'bg-orange-500/15 text-orange-300 border-orange-400/40',
                  bar: 'from-amber-500 to-orange-400',
                  waveColor: '#F97316',
                }
              : {
                  border: 'border-emerald-400/40',
                  badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40',
                  bar: 'from-emerald-500 to-green-400',
                  waveColor: '#22C55E',
                };

            return (
              <div
                key={wb.id}
                className={`relative rounded-3xl bg-[#0E1734] border ${palette.border} p-5 overflow-hidden space-y-4`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      {isDanger && (
                        <BellRing className="w-4 h-4 text-red-400 animate-bounce shrink-0" />
                      )}
                      {isWarn && (
                        <AlertTriangle className="w-4 h-4 text-orange-300 shrink-0" />
                      )}
                      {!isDanger && !isWarn && (
                        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                      <h3 className="font-display text-lg font-bold text-white">
                        {t(wb.name, wb.nameTa)}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[11px] font-extrabold tracking-wide ${palette.badge}`}
                      >
                        {wb.statusLabel}
                      </span>
                      <span className="text-xs font-semibold text-slate-300 flex items-center gap-1">
                        {isDanger && <TrendingUp className="w-3.5 h-3.5 text-red-400" />}
                        {isWarn && <ArrowStable className="w-3.5 h-3.5 text-orange-300" />}
                        {wb.trendText}
                      </span>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-mono text-2xl font-extrabold text-white tabular-nums">
                      {wb.levelText}
                    </p>
                    {wb.alertNote && (
                      <p className="text-[11px] font-semibold text-red-400 mt-0.5">
                        {wb.alertNote}
                      </p>
                    )}
                  </div>
                </div>

                {/* Animated Water Level Bar */}
                <div className="space-y-1.5">
                  <div className="h-3.5 w-full rounded-full bg-[#060B1A] border border-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${palette.bar} transition-all duration-1000 ease-out`}
                      style={{ width: animateBars ? `${wb.fillPct}%` : '0%' }}
                    />
                  </div>
                </div>

                {/* Animated Wave Graphic */}
                <div className="relative h-7 rounded-xl bg-[#060B1A]/70 overflow-hidden border border-white/5">
                  <div className="animate-wave-slow flex w-[200%] h-full">
                    <svg viewBox="0 0 300 28" preserveAspectRatio="none" className="w-1/2 h-full">
                      <path
                        d="M0,14 C35,4 70,24 105,14 C140,4 175,24 210,14 C245,4 275,20 300,14 L300,28 L0,28 Z"
                        fill={palette.waveColor}
                        fillOpacity="0.35"
                      />
                    </svg>
                    <svg viewBox="0 0 300 28" preserveAspectRatio="none" className="w-1/2 h-full">
                      <path
                        d="M0,14 C35,4 70,24 105,14 C140,4 175,24 210,14 C245,4 275,20 300,14 L300,28 L0,28 Z"
                        fill={palette.waveColor}
                        fillOpacity="0.35"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Upload River / Lake Photo Section */}
        <div className="rounded-3xl bg-[#0E1734] border border-sky-400/25 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                📸 Upload River / Lake Photo
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
                Share live field photo of Adyar River level or Velachery Lake overflow with date &amp; time.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              'Adyar River level',
              'Velachery Lake overflow',
              'Cooum River',
              'Chembarambakkam Lake',
            ].map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setSelectedWaterBody(loc)}
                className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                  selectedWaterBody === loc
                    ? 'bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] border-transparent text-white'
                    : 'bg-[#070D1F] border-white/10 text-slate-300 hover:border-white/25'
                }`}
              >
                {loc}
              </button>
            ))}
          </div>

          <PhotoUploadWidget
            title="📸 Upload River / Lake Photo"
            subtitle={`Tagging location: ${selectedWaterBody} · Auto-stamped with current date & time`}
            items={riverPhotos}
            onAddItems={(newItems) => {
              const dateTimeStamp = new Date().toLocaleString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              });
              setRiverPhotos((prev) =>
                [
                  ...prev,
                  ...newItems.map((item) => ({
                    ...item,
                    timestamp: dateTimeStamp,
                    caption: selectedWaterBody,
                  })),
                ].slice(0, 4)
              );
            }}
            onRemoveItem={(id) =>
              setRiverPhotos((prev) => prev.filter((item) => item.id !== id))
            }
            maxItems={4}
            successMessage="Photo Added ✅ - River / Lake observation logged with date & time"
          />

          {riverPhotos.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              {riverPhotos.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#070D1F] border border-sky-400/25 overflow-hidden"
                >
                  <img
                    src={item.dataUrl}
                    alt={item.caption || 'River or Lake live photo'}
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-white flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-sky-400" />
                      {item.caption || selectedWaterBody}
                    </span>
                    <span className="font-mono text-emerald-300 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {item.timestamp}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
