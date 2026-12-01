import React, { useEffect, useRef, useState } from 'react';
import {
  BellRing,
  CloudRain,
  Wind,
  ThermometerSnowflake,
  Volume2,
  VolumeX,
  MessageSquareShare,
  TrendingUp,
  CheckCircle2,
  X,
  Cloud,
  Fan,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface RiverMonitorCard {
  id: string;
  name: string;
  levelRatio: string;
  fullPct: number;
  statusLabel: string;
  trendText: string;
  alertMessage?: string;
  tone: 'red' | 'orange' | 'green';
  history6h: number[]; // 6 points for last 6h water level trend
}

const RIVER_CARDS: RiverMonitorCard[] = [
  {
    id: 'rc-adyar',
    name: 'Adyar River',
    levelRatio: '4.8m / Danger 5.0m',
    fullPct: 96,
    statusLabel: 'DANGER RED',
    trendText: 'Rising ↑ 0.3m/hr',
    alertMessage: 'OVERFLOW in 40 mins! Evacuate Adyar NOW',
    tone: 'red',
    history6h: [3.3, 3.6, 3.9, 4.2, 4.5, 4.8],
  },
  {
    id: 'rc-cooum',
    name: 'Cooum River',
    levelRatio: '3.2m / Danger 4.0m',
    fullPct: 80,
    statusLabel: 'WARNING ORANGE',
    trendText: 'Rising ↑ 0.1m/hr',
    tone: 'orange',
    history6h: [2.7, 2.8, 2.9, 3.0, 3.1, 3.2],
  },
  {
    id: 'rc-velachery',
    name: 'Velachery Lake',
    levelRatio: '95% Full',
    fullPct: 95,
    statusLabel: 'DANGER RED',
    trendText: 'Overflow Started!',
    tone: 'red',
    history6h: [74, 79, 83, 88, 92, 95],
  },
  {
    id: 'rc-chembarambakkam',
    name: 'Chembarambakkam Lake',
    levelRatio: '78% Full',
    fullPct: 78,
    statusLabel: 'SAFE GREEN',
    trendText: 'Stable',
    tone: 'green',
    history6h: [76, 77, 78, 78, 78, 78],
  },
];

const CLIMATE_RAIN_DROPS = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  left: `${8 + i * 8}%`,
  delay: `${(i % 4) * 0.22}s`,
}));

export const RiverClimateAlertsSection: React.FC = () => {
  const { t } = useLanguage();
  const [animateFill, setAnimateFill] = useState<boolean>(false);
  const [sirenEnabled, setSirenEnabled] = useState<boolean>(false);
  const [showSmsBox, setShowSmsBox] = useState<boolean>(false);
  const [smsTarget, setSmsTarget] = useState<string>('');
  const [smsConfirmed, setSmsConfirmed] = useState<string | null>(null);
  const [showPushPopup, setShowPushPopup] = useState<boolean>(true);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const sirenTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const tmr = window.setTimeout(() => setAnimateFill(true), 80);
    return () => window.clearTimeout(tmr);
  }, []);

  // Loud Siren Audio Beep Loop
  useEffect(() => {
    const triggerLoudBeep = () => {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') void ctx.resume();

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.linearRampToValueAtTime(620, now + 0.25);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.44);
      } catch {
        // Audio unavailable
      }
    };

    if (sirenEnabled) {
      triggerLoudBeep();
      sirenTimerRef.current = window.setInterval(triggerLoudBeep, 700);
    } else if (sirenTimerRef.current !== null) {
      window.clearInterval(sirenTimerRef.current);
      sirenTimerRef.current = null;
    }

    return () => {
      if (sirenTimerRef.current !== null) {
        window.clearInterval(sirenTimerRef.current);
        sirenTimerRef.current = null;
      }
    };
  }, [sirenEnabled]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) void audioCtxRef.current.close();
    };
  }, []);

  const handleSmsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = smsTarget.trim() || '+91 98765 43210';
    setSmsConfirmed(`WhatsApp & SMS River Alerts activated for ${num}.`);
    setShowSmsBox(false);
    setSmsTarget('');
  };

  return (
    <section aria-labelledby="river-climate-heading" className="space-y-5">
      {/* Top Urgent Auto Alert Banner */}
      <div
        role="alert"
        className="animate-banner-flash rounded-2xl border px-4 py-4 sm:px-5 space-y-3 shadow-xl shadow-red-950/50"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <span className="relative flex h-3.5 w-3.5 shrink-0 mt-1 sm:mt-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-90" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-white" />
            </span>
            <p className="font-display text-sm sm:text-base font-extrabold text-white leading-snug">
              🚨 URGENT: Adyar River OVERFLOW in 40 mins - Adyar, Saidapet people MOVE TO HIGHER PLACE NOW
            </p>
          </div>
        </div>

        {/* Auto Alert Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setShowSmsBox((v) => !v);
              setSmsConfirmed(null);
            }}
            className="min-h-[40px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
          >
            <MessageSquareShare className="w-4 h-4" />
            Get Alert on WhatsApp / SMS
          </button>

          <button
            type="button"
            onClick={() => setSirenEnabled((v) => !v)}
            aria-pressed={sirenEnabled}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
              sirenEnabled
                ? 'bg-amber-400 text-slate-950 shadow-lg animate-pulse'
                : 'bg-black/35 hover:bg-black/50 border border-white/20 text-white'
            }`}
          >
            {sirenEnabled ? (
              <>
                <Volume2 className="w-4 h-4" />
                Loud Siren Alert ON (Stop)
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4" />
                Enable Loud Siren Alert
              </>
            )}
          </button>
        </div>

        {showSmsBox && (
          <form
            onSubmit={handleSmsSubmit}
            className="rounded-xl bg-black/35 border border-white/20 p-3 flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="tel"
              value={smsTarget}
              onChange={(e) => setSmsTarget(e.target.value)}
              placeholder="Enter WhatsApp / Mobile Number (+91 ...)"
              className="flex-1 h-10 px-3 rounded-lg bg-[#070D1F] border border-white/20 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-white"
            />
            <button
              type="submit"
              className="min-h-[40px] px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold cursor-pointer whitespace-nowrap"
            >
              Subscribe Alerts
            </button>
          </form>
        )}

        {smsConfirmed && (
          <div className="rounded-xl bg-emerald-500/20 border border-emerald-300/40 px-3 py-2 text-xs text-emerald-100 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{smsConfirmed}</span>
          </div>
        )}
      </div>

      {/* Section Title + Push Notification Style Popup */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2
            id="river-climate-heading"
            className="font-display text-xl sm:text-2xl font-extrabold text-white"
          >
            {t('LIVE RIVER & CLIMATE ALERTS', 'நேரடி ஆறு & வானிலை எச்சரிக்கைகள்')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            {t(
              'Real-time Chennai river basin gauges, 6-hour rise charts & sudden weather warnings.',
              'சென்னை ஆறுகளின் நீர்மட்டம், 6 மணி நேர உயர்வு வரைபடம் & திடீர் வானிலை எச்சரிக்கைகள்.'
            )}
          </p>
        </div>

        {/* Push Notification Style Popup */}
        {showPushPopup && (
          <div
            role="status"
            className="rounded-2xl bg-gradient-to-r from-[#1A1340] to-[#0E1F47] border border-sky-400/50 px-4 py-2.5 shadow-lg shadow-blue-950/60 flex items-center justify-between gap-3 animate-pulse"
          >
            <div className="flex items-center gap-2.5 text-xs font-semibold text-white">
              <CloudRain className="w-4 h-4 text-sky-300 shrink-0" />
              <span>Climate Changed! Rain Increased 50% in 30 mins</span>
            </div>
            <button
              type="button"
              onClick={() => setShowPushPopup(false)}
              aria-label="Dismiss climate push notification"
              className="w-6 h-6 rounded-lg hover:bg-white/10 flex items-center justify-center text-slate-300 cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* 1. RIVER LEVEL LIVE MONITOR - 4 Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {RIVER_CARDS.map((card) => {
          const isDanger = card.tone === 'red';
          const isWarn = card.tone === 'orange';

          const theme = isDanger
            ? {
                border: 'border-red-500/50',
                badge: 'text-red-400 bg-red-500/15 border-red-500/40',
                bar: 'from-rose-600 to-red-400',
                stroke: '#F87171',
                wave: '#EF4444',
              }
            : isWarn
            ? {
                border: 'border-orange-400/45',
                badge: 'text-orange-300 bg-orange-500/15 border-orange-400/40',
                bar: 'from-amber-500 to-orange-400',
                stroke: '#FB923C',
                wave: '#F97316',
              }
            : {
                border: 'border-emerald-400/40',
                badge: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/40',
                bar: 'from-emerald-500 to-green-400',
                stroke: '#34D399',
                wave: '#22C55E',
              };

          // Build 6-hour SVG polyline points
          const minV = Math.min(...card.history6h);
          const maxV = Math.max(...card.history6h);
          const range = Math.max(0.1, maxV - minV);
          const sparkPoints = card.history6h
            .map((val, i) => {
              const px = 6 + i * 24;
              const py = 32 - ((val - minV) / range) * 22;
              return `${px},${py.toFixed(1)}`;
            })
            .join(' ');

          return (
            <div
              key={card.id}
              className={`rounded-2xl bg-[#0D1631] border ${theme.border} p-4 flex flex-col justify-between space-y-3`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {isDanger ? (
                      <BellRing className="w-4 h-4 text-red-400 animate-bounce shrink-0" />
                    ) : isWarn ? (
                      <AlertTriangle className="w-4 h-4 text-orange-300 shrink-0" />
                    ) : (
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    <h3 className="font-display font-bold text-white text-base">
                      {card.name}
                    </h3>
                  </div>
                  <span className="font-mono text-sm font-extrabold text-white tabular-nums">
                    {card.fullPct}%
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`px-2 py-0.5 rounded border text-[10px] font-extrabold ${theme.badge}`}>
                    {card.statusLabel}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-300 flex items-center gap-1">
                    {isDanger || isWarn ? <TrendingUp className="w-3 h-3 text-red-400" /> : null}
                    {card.trendText}
                  </span>
                </div>

                <p className="text-xs font-mono text-slate-300 tabular-nums">{card.levelRatio}</p>

                {card.alertMessage && (
                  <p className="text-[11px] font-bold text-red-300 leading-snug">
                    {card.alertMessage}
                  </p>
                )}
              </div>

              {/* Animated Water Filling Bar */}
              <div className="space-y-2">
                <div className="h-2.5 w-full rounded-full bg-[#060B1A] overflow-hidden border border-white/10">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${theme.bar} transition-all duration-1000 ease-out`}
                    style={{ width: animateFill ? `${card.fullPct}%` : '0%' }}
                  />
                </div>

                {/* Last 6 Hours Water Level Going Up Sparkline */}
                <div className="rounded-xl bg-[#070D1F] border border-white/5 px-2.5 py-1.5">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 mb-0.5">
                    <span>Last 6h Level</span>
                    <span>Now</span>
                  </div>
                  <svg viewBox="0 0 132 38" className="w-full h-8 overflow-visible" aria-label={`${card.name} 6 hour trend`}>
                    <polyline
                      fill="none"
                      stroke={theme.stroke}
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={sparkPoints}
                    />
                  </svg>
                </div>

                {/* Animated Wave */}
                <div className="h-5 rounded-lg bg-[#060B1A] overflow-hidden">
                  <div className="animate-wave-slow flex w-[200%] h-full">
                    <svg viewBox="0 0 240 20" preserveAspectRatio="none" className="w-1/2 h-full">
                      <path
                        d="M0,10 C30,3 60,17 90,10 C120,3 150,17 180,10 C210,3 225,14 240,10 L240,20 L0,20 Z"
                        fill={theme.wave}
                        fillOpacity="0.35"
                      />
                    </svg>
                    <svg viewBox="0 0 240 20" preserveAspectRatio="none" className="w-1/2 h-full">
                      <path
                        d="M0,10 C30,3 60,17 90,10 C120,3 150,17 180,10 C210,3 225,14 240,10 L240,20 L0,20 Z"
                        fill={theme.wave}
                        fillOpacity="0.35"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. CLIMATE CHANGING ALERT - 3 Animated Weather Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Heavy Rain Alert - RED */}
        <div className="relative rounded-2xl bg-gradient-to-br from-[#290F1E] via-[#18102D] to-[#0D1631] border border-red-500/45 p-5 overflow-hidden space-y-3">
          {/* Falling Rain Animation */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden opacity-45">
            {CLIMATE_RAIN_DROPS.map((drop) => (
              <span
                key={drop.id}
                className="animate-rain absolute -top-4 w-[1.5px] h-5 bg-sky-300/80 rounded-full"
                style={{ left: drop.left, animationDelay: drop.delay }}
              />
            ))}
          </div>

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="px-2 py-0.5 rounded bg-red-500/20 border border-red-400/50 text-[10px] font-extrabold text-red-300">
              RED · NEXT 3 HOURS
            </span>
            <CloudRain className="w-5 h-5 text-red-400 animate-bounce" />
          </div>

          <div className="relative z-10 space-y-1">
            <h3 className="font-display text-lg font-bold text-white">
              Heavy Rain Alert · Chennai
            </h3>
            <p className="font-mono text-2xl font-extrabold text-red-300 tabular-nums">
              120mm Rain Expected
            </p>
            <p className="text-xs font-semibold text-red-200 pt-1">
              Stay Home, Don&apos;t Go Out
            </p>
          </div>
        </div>

        {/* Card 2: Wind Speed - ORANGE */}
        <div className="relative rounded-2xl bg-gradient-to-br from-[#27180E] via-[#18142C] to-[#0D1631] border border-orange-400/45 p-5 overflow-hidden space-y-3">
          {/* Moving Clouds */}
          <div aria-hidden="true" className="pointer-events-none absolute top-2 right-12 opacity-20 animate-cloud-drift">
            <Cloud className="w-16 h-16 text-orange-200" />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="px-2 py-0.5 rounded bg-orange-500/20 border border-orange-400/50 text-[10px] font-extrabold text-orange-300">
              ORANGE · STRONG WIND
            </span>
            <div className="flex items-center gap-1.5 text-orange-300">
              <Wind className="w-4 h-4" />
              <Fan className="w-5 h-5 animate-spin-wind" />
            </div>
          </div>

          <div className="relative z-10 space-y-1">
            <h3 className="font-display text-lg font-bold text-white">
              Wind Speed
            </h3>
            <p className="font-mono text-2xl font-extrabold text-orange-300 tabular-nums">
              65 km/h
            </p>
            <p className="text-xs font-semibold text-orange-200 pt-1">
              Strong Wind · Trees may fall
            </p>
          </div>
        </div>

        {/* Card 3: Temperature Drop - BLUE */}
        <div className="relative rounded-2xl bg-gradient-to-br from-[#0B1E42] via-[#10183A] to-[#0D1631] border border-sky-400/45 p-5 overflow-hidden space-y-3">
          {/* Moving Clouds + Light Rain */}
          <div aria-hidden="true" className="pointer-events-none absolute top-2 right-10 opacity-25 animate-cloud-drift">
            <Cloud className="w-16 h-16 text-sky-300" />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/50 text-[10px] font-extrabold text-sky-300">
              BLUE · SUDDEN CLIMATE CHANGE
            </span>
            <ThermometerSnowflake className="w-5 h-5 text-sky-300 animate-pulse" />
          </div>

          <div className="relative z-10 space-y-1">
            <h3 className="font-display text-lg font-bold text-white">
              Temperature Drop
            </h3>
            <p className="font-mono text-2xl font-extrabold text-sky-300 tabular-nums">
              24°C to 21°C
            </p>
            <p className="text-xs font-semibold text-sky-200 pt-1">
              Cold + Rain - Keep Children Safe
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
