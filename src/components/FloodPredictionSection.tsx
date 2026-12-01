import React, { useEffect, useState } from 'react';
import { BellPlus, CloudRain, CheckCircle2, TrendingUp } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface PredictionCardItem {
  id: string;
  time: string;
  zone: string;
  riskLabel: 'HIGH RISK' | 'MEDIUM RISK' | 'LOW RISK';
  pct: number;
  tone: 'red' | 'orange' | 'green';
  note: string;
}

const PREDICTIONS: PredictionCardItem[] = [
  {
    id: 'pred-velachery',
    time: 'Today 6 PM',
    zone: 'Velachery',
    riskLabel: 'HIGH RISK',
    pct: 85,
    tone: 'red',
    note: 'Marsh backflow + peak evening rainfall band',
  },
  {
    id: 'pred-tambaram',
    time: 'Tomorrow 6 AM',
    zone: 'Tambaram',
    riskLabel: 'MEDIUM RISK',
    pct: 60,
    tone: 'orange',
    note: 'Chembarambakkam surplus runoff cresting',
  },
  {
    id: 'pred-adyar',
    time: 'Tomorrow 12 PM',
    zone: 'Adyar',
    riskLabel: 'LOW RISK',
    pct: 25,
    tone: 'green',
    note: 'Ebb tide window improving estuary drainage',
  },
];

const WATER_TREND_POINTS = [
  { label: 'Now', ft: 2.1, x: 25, y: 120 },
  { label: '+4h', ft: 2.8, x: 88, y: 102 },
  { label: '+8h', ft: 3.6, x: 152, y: 80 },
  { label: '+12h', ft: 4.2, x: 216, y: 58 },
  { label: '+16h', ft: 4.6, x: 280, y: 40 },
  { label: '+24h', ft: 4.9, x: 345, y: 26 },
];

export const FloodPredictionSection: React.FC = () => {
  const { t } = useLanguage();
  const [animateBars, setAnimateBars] = useState<boolean>(false);
  const [warningOpen, setWarningOpen] = useState<boolean>(false);
  const [selectedZone, setSelectedZone] = useState<string>('Velachery');
  const [contactInput, setContactInput] = useState<string>('');
  const [subscribedMsg, setSubscribedMsg] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setAnimateBars(true), 80);
    return () => window.clearTimeout(timer);
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const target = contactInput.trim() || 'this device';
    setSubscribedMsg(`Early warning alerts activated for ${selectedZone} (${target}).`);
    setWarningOpen(false);
    setContactInput('');
  };

  return (
    <section
      aria-labelledby="flood-prediction-heading"
      className="rounded-3xl bg-gradient-to-br from-[#0F1B3D] via-[#0B1430] to-[#14173D] border border-indigo-400/25 p-5 sm:p-6 space-y-5 shadow-xl shadow-black/35"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#5B3DF5] to-[#00A3FF] flex items-center justify-center text-white shrink-0">
            <CloudRain className="w-5 h-5" />
          </div>
          <div>
            <h2
              id="flood-prediction-heading"
              className="font-display text-lg sm:text-xl font-bold text-white"
            >
              {t('AI Flood Prediction - Next 24 Hours', 'AI வெள்ள கணிப்பு - அடுத்த 24 மணி நேரம்')}
            </h2>
            <p className="text-xs text-slate-300">
              {t(
                'Hydro-AI basin forecast combining IMD rain bands & reservoir discharge',
                'IMD மழை மற்றும் நீர்த்தேக்க திறப்பு அடிப்படையிலான AI வெள்ள கணிப்பு'
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setWarningOpen((v) => !v);
            setSubscribedMsg(null);
          }}
          className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#5B3DF5] via-[#3B66F5] to-[#00A3FF] hover:opacity-95 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-950/50 cursor-pointer transition-opacity whitespace-nowrap"
        >
          <BellPlus className="w-4 h-4" />
          {t('Get Early Warning', 'முன்கூட்டிய எச்சரிக்கை பெறு')}
        </button>
      </div>

      {/* Interactive Early Warning Subscription Drawer */}
      {warningOpen && (
        <form
          onSubmit={handleSubscribe}
          className="rounded-2xl bg-[#070D1F] border border-sky-400/35 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
        >
          <select
            aria-label="Select zone for early warning"
            value={selectedZone}
            onChange={(e) => setSelectedZone(e.target.value)}
            className="h-11 px-3 rounded-xl bg-[#0E1734] border border-white/15 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
          >
            <option value="Velachery">Velachery (85% High Risk)</option>
            <option value="Tambaram">Tambaram (60% Medium Risk)</option>
            <option value="Adyar">Adyar (25% Low Risk)</option>
          </select>
          <input
            type="text"
            value={contactInput}
            onChange={(e) => setContactInput(e.target.value)}
            placeholder="Mobile number or email (optional for push)"
            className="flex-1 h-11 px-3.5 rounded-xl bg-[#0E1734] border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
          <button
            type="submit"
            className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            Activate Alert
          </button>
        </form>
      )}

      {subscribedMsg && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 px-4 py-2.5 text-xs sm:text-sm text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{subscribedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* 3 Animated Prediction Cards */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {PREDICTIONS.map((item) => {
            const palette =
              item.tone === 'red'
                ? {
                    border: 'border-red-500/45',
                    text: 'text-red-400',
                    bar: 'from-rose-500 to-red-500',
                    dot: 'bg-red-500',
                  }
                : item.tone === 'orange'
                ? {
                    border: 'border-orange-400/45',
                    text: 'text-orange-300',
                    bar: 'from-amber-400 to-orange-500',
                    dot: 'bg-orange-400',
                  }
                : {
                    border: 'border-emerald-400/40',
                    text: 'text-emerald-400',
                    bar: 'from-emerald-400 to-teal-500',
                    dot: 'bg-emerald-400',
                  };

            return (
              <div
                key={item.id}
                className={`rounded-2xl bg-[#080F24]/90 border ${palette.border} p-4 flex flex-col justify-between space-y-3.5 transition-transform duration-200 hover:-translate-y-0.5`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-300">{item.time}</span>
                    <span className="relative flex h-2.5 w-2.5 shrink-0">
                      <span
                        className={`animate-ping absolute inline-flex h-full w-full rounded-full ${palette.dot} opacity-75`}
                      />
                      <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${palette.dot}`} />
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-bold text-white">
                    {item.zone}
                  </h3>

                  <div className="flex items-baseline justify-between gap-2">
                    <span className={`text-xs font-extrabold tracking-wide ${palette.text}`}>
                      {item.riskLabel}
                    </span>
                    <span className={`font-mono text-xl font-extrabold tabular-nums ${palette.text}`}>
                      {item.pct}%
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="h-2 w-full rounded-full bg-[#050917] overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${palette.bar} transition-all duration-1000 ease-out`}
                      style={{ width: animateBars ? `${item.pct}%` : '0%' }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 leading-snug">{item.note}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Animated Water Level Going Up Line Chart with Rain Icon */}
        <div className="lg:col-span-5 rounded-2xl bg-[#070D1F]/90 border border-white/10 p-4 flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CloudRain className="w-4 h-4 text-sky-400" />
              <h3 className="font-display text-sm font-bold text-white">
                Projected Water Level Trend
              </h3>
            </div>
            <span className="text-xs font-mono text-red-400 font-semibold flex items-center gap-1 tabular-nums">
              <TrendingUp className="w-3.5 h-3.5" />
              2.1ft → 4.9ft
            </span>
          </div>

          <div className="w-full h-36">
            <svg viewBox="0 0 370 150" className="w-full h-full overflow-visible" role="img" aria-label="Rising water level line chart">
              <defs>
                <linearGradient id="water-chart-line" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="55%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#EF4444" />
                </linearGradient>
                <linearGradient id="water-chart-area" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#060B1A" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines */}
              <g stroke="#1E293B" strokeWidth="1" strokeDasharray="3 3">
                <line x1="20" y1="30" x2="355" y2="30" />
                <line x1="20" y1="70" x2="355" y2="70" />
                <line x1="20" y1="110" x2="355" y2="110" />
              </g>

              {/* Area Fill */}
              <polygon
                points="25,120 88,102 152,80 216,58 280,40 345,26 345,130 25,130"
                fill="url(#water-chart-area)"
              />

              {/* Animated Rising Water Line */}
              <polyline
                fill="none"
                stroke="url(#water-chart-line)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-draw-line"
                points="25,120 88,102 152,80 216,58 280,40 345,26"
              />

              {/* Data Points + Labels */}
              {WATER_TREND_POINTS.map((pt, idx) => (
                <g key={pt.label}>
                  {idx === WATER_TREND_POINTS.length - 1 && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="8"
                      fill="#EF4444"
                      fillOpacity="0.3"
                      className="animate-ping"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="4"
                    fill={idx >= 4 ? '#EF4444' : idx >= 2 ? '#F59E0B' : '#38BDF8'}
                    stroke="#060B1A"
                    strokeWidth="1.5"
                  />
                  <text
                    x={pt.x}
                    y="144"
                    fill="#94A3B8"
                    fontSize="10"
                    fontFamily="JetBrains Mono"
                    textAnchor="middle"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
};
