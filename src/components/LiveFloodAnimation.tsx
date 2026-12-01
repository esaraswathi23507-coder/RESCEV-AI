import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  CheckCircle2,
  Film,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

const TOTAL_DURATION = 15; // seconds

interface SceneMeta {
  index: number;
  start: number;
  end: number;
  label: string;
  caption: string;
}

const SCENES: SceneMeta[] = [
  {
    index: 1,
    start: 0,
    end: 3,
    label: 'Storm',
    caption: 'Chennai Flood - Dec 3, 2:30 PM',
  },
  {
    index: 2,
    start: 3,
    end: 6,
    label: 'Rising Water',
    caption: 'Water Level Rising - 4.2ft in Velachery',
  },
  {
    index: 3,
    start: 6,
    end: 10,
    label: 'Rescue Boat',
    caption: 'Rescue Team Arriving - ETA 12 mins',
  },
  {
    index: 4,
    start: 10,
    end: 13,
    label: 'ISRO + AI',
    caption: 'ISRO + AI Scanning - 8.5m Accuracy',
  },
  {
    index: 5,
    start: 13,
    end: 15,
    label: 'Safe Shelter',
    caption: '950 People Safe - 2650 Food Packets Delivered',
  },
];

const HEAVY_RAIN = Array.from({ length: 42 }, (_, i) => ({
  id: i,
  left: `${(i * 2.4 + (i % 5) * 0.9) % 100}%`,
  delay: `${(i % 9) * 0.11}s`,
  duration: `${0.62 + (i % 4) * 0.14}s`,
}));

export const LiveFloodAnimation: React.FC = () => {
  const { t } = useLanguage();
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [rainSoundOn, setRainSoundOn] = useState<boolean>(false);

  const lastTickRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Smooth 15-second video playback clock
  useEffect(() => {
    if (!isPlaying) {
      lastTickRef.current = null;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }

    const step = (now: number) => {
      if (lastTickRef.current !== null) {
        const dt = (now - lastTickRef.current) / 1000;
        setCurrentTime((prev) => {
          const next = prev + dt;
          return next >= TOTAL_DURATION ? next % TOTAL_DURATION : next;
        });
      }
      lastTickRef.current = now;
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying]);

  // Background rain ambient sound generator (Web Audio API filtered noise)
  useEffect(() => {
    const startRainAudio = () => {
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;

        if (!audioCtxRef.current) {
          const ctx = new AudioCtx();
          const bufferSize = ctx.sampleRate * 2;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i += 1) {
            data[i] = (Math.random() * 2 - 1) * 0.45;
          }

          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          noise.loop = true;

          const bandpass = ctx.createBiquadFilter();
          bandpass.type = 'bandpass';
          bandpass.frequency.value = 950;
          bandpass.Q.value = 0.7;

          const gain = ctx.createGain();
          gain.gain.value = 0.09;

          noise.connect(bandpass);
          bandpass.connect(gain);
          gain.connect(ctx.destination);
          noise.start();

          audioCtxRef.current = ctx;
          gainNodeRef.current = gain;
        }

        if (audioCtxRef.current.state === 'suspended') {
          void audioCtxRef.current.resume();
        }
        if (gainNodeRef.current) {
          gainNodeRef.current.gain.value = isPlaying ? 0.09 : 0.02;
        }
      } catch {
        // Audio context unavailable
      }
    };

    if (rainSoundOn) {
      startRainAudio();
    } else if (audioCtxRef.current && audioCtxRef.current.state === 'running') {
      void audioCtxRef.current.suspend();
    }
  }, [rainSoundOn, isPlaying]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  const currentScene =
    SCENES.find((s) => currentTime >= s.start && currentTime < s.end) ?? SCENES[0];

  const sceneProgress = Math.min(
    1,
    Math.max(0, (currentTime - currentScene.start) / (currentScene.end - currentScene.start))
  );

  const handleReplay = () => {
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const handleSeekClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    setCurrentTime(pct * TOTAL_DURATION);
  };

  const formatTime = (sec: number) => `00:${Math.floor(sec).toString().padStart(2, '0')}`;
  const overallPct = (currentTime / TOTAL_DURATION) * 100;

  // Lightning flashes in Scene 1 around 0.8s and 2.1s
  const lightningFlash =
    currentScene.index === 1 &&
    ((currentTime > 0.75 && currentTime < 0.95) || (currentTime > 2.05 && currentTime < 2.28));

  // Scene 2 rising water level percentage (30% -> 62%)
  const scene2WaterPct = currentScene.index === 2 ? 26 + sceneProgress * 36 : 42;

  // Scene 3 orange boat horizontal position (-12% -> 76%)
  const boatLeftPct = currentScene.index === 3 ? -8 + sceneProgress * 82 : 35;

  // Scene 4 drone position (8% -> 82%)
  const droneLeftPct = currentScene.index === 4 ? 10 + sceneProgress * 72 : 45;

  return (
    <section aria-labelledby="rescuev-video-heading" className="space-y-3">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#6D28D9] to-[#00A3FF] flex items-center justify-center text-white shrink-0">
            <Film className="w-4 h-4" />
          </div>
          <h2
            id="rescuev-video-heading"
            className="font-display text-lg sm:text-xl font-bold text-white"
          >
            {t('RESCUEV AI - Live Flood Rescue Animation', 'RESCUEV AI - நேரடி வெள்ள மீட்பு காணொளி')}
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400 tabular-nums">
          <span>{t('Scene', 'காட்சி')} {currentScene.index}/5</span>
          <span aria-hidden="true">·</span>
          <span className="text-sky-300">{currentScene.label}</span>
        </div>
      </div>

      {/* Full 16:9 Animated Video Card */}
      <div
        className={`relative w-full aspect-video rounded-3xl overflow-hidden border border-indigo-400/30 bg-[#050917] shadow-2xl shadow-black/60 select-none ${
          !isPlaying ? 'paused-anim' : ''
        }`}
      >
        {/* Top Broadcast Overlay Bar */}
        <div className="absolute top-0 inset-x-0 z-30 flex items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-gradient-to-b from-black/75 via-black/35 to-transparent">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span
                className={`${
                  isPlaying ? 'animate-ping' : ''
                } absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-85`}
              />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
            </span>
            <span className="text-[11px] sm:text-xs font-display font-bold tracking-wide text-white">
              RESCUEV AI · CHENNAI RESCUE FEED
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRainSoundOn((v) => !v)}
              aria-label={rainSoundOn ? 'Mute background rain sound' : 'Play background rain sound'}
              title={rainSoundOn ? 'Rain Sound ON' : 'Rain Sound OFF'}
              className={`min-h-[36px] px-2.5 sm:px-3 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 border backdrop-blur-md cursor-pointer transition-colors ${
                rainSoundOn
                  ? 'bg-sky-500/25 border-sky-400/50 text-sky-200'
                  : 'bg-black/45 border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              {rainSoundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{rainSoundOn ? 'Rain Audio ON' : 'Rain Audio'}</span>
            </button>
          </div>
        </div>

        {/* ============================================================
            SCENE 1 (0 - 3s): Dark Cloudy Chennai Sky, Heavy Rain, Lightning
        ============================================================ */}
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            currentScene.index === 1 ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          <div
            className={`absolute inset-0 transition-colors duration-75 ${
              lightningFlash
                ? 'bg-gradient-to-b from-slate-200/35 via-[#1E294F] to-[#060B1A]'
                : 'bg-gradient-to-b from-[#060A18] via-[#0E1838] to-[#081229]'
            }`}
          />

          {/* Heavy Storm Clouds & Lightning Bolt */}
          <svg viewBox="0 0 800 450" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
            <g fill="#0F172A" fillOpacity="0.9">
              <ellipse cx="140" cy="65" rx="180" ry="52" />
              <ellipse cx="380" cy="52" rx="210" ry="58" />
              <ellipse cx="640" cy="70" rx="190" ry="50" />
            </g>
            {lightningFlash && (
              <polyline
                points="480,45 450,145 495,152 442,270 470,175 430,165 480,45"
                fill="#F8FAFC"
                stroke="#BAE6FD"
                strokeWidth="3"
              />
            )}
            {/* Chennai Skyline Silhouette */}
            <g fill="#070D1D">
              <rect x="40" y="250" width="75" height="200" />
              <rect x="130" y="210" width="90" height="240" />
              <rect x="240" y="270" width="70" height="180" />
              <rect x="330" y="220" width="110" height="230" />
              <rect x="460" y="255" width="85" height="195" />
              <rect x="570" y="200" width="95" height="250" />
              <rect x="685" y="245" width="85" height="205" />
            </g>
            <g fill="#FDE68A" fillOpacity="0.45">
              <rect x="150" y="232" width="12" height="14" />
              <rect x="174" y="232" width="12" height="14" />
              <rect x="355" y="245" width="14" height="14" />
              <rect x="590" y="225" width="14" height="16" />
            </g>
          </svg>

          {/* Heavy Falling Rain */}
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
            {HEAVY_RAIN.map((drop) => (
              <span
                key={drop.id}
                className="animate-rain absolute -top-6 w-[2px] h-9 rounded-full bg-gradient-to-b from-transparent via-sky-300/75 to-white/90"
                style={{
                  left: drop.left,
                  animationDelay: drop.delay,
                  animationDuration: drop.duration,
                }}
              />
            ))}
          </div>
        </div>

        {/* ============================================================
            SCENE 2 (3 - 6s): Water Level Rising, Houses Submerging, Red Siren
        ============================================================ */}
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            currentScene.index === 2 ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A1128] via-[#121D42] to-[#091330]" />

          {/* Red Alert Siren Pole */}
          <div className="absolute top-14 right-6 sm:right-12 z-20 flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-red-600 animate-beacon-red flex items-center justify-center border-2 border-red-200">
              <div className="w-3 h-3 rounded-full bg-white" />
            </div>
            <div className="w-1.5 h-16 bg-slate-600" />
          </div>

          {/* Velachery Houses Going Under Water */}
          <svg viewBox="0 0 800 450" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
            {/* House 1 */}
            <g>
              <polygon points="90,260 175,205 260,260" fill="#312E81" />
              <rect x="105" y="260" width="140" height="170" fill="#1E293B" stroke="#475569" strokeWidth="2" />
              <rect x="130" y="285" width="32" height="32" fill="#FBBF24" fillOpacity="0.8" />
              <rect x="188" y="285" width="32" height="32" fill="#FBBF24" fillOpacity="0.8" />
              <rect x="155" y="345" width="38" height="75" fill="#0F172A" />
            </g>
            {/* House 2 */}
            <g>
              <polygon points="315,245 415,185 515,245" fill="#3730A3" />
              <rect x="330" y="245" width="170" height="185" fill="#1E293B" stroke="#475569" strokeWidth="2" />
              <rect x="358" y="272" width="36" height="34" fill="#FDE68A" fillOpacity="0.85" />
              <rect x="432" y="272" width="36" height="34" fill="#FDE68A" fillOpacity="0.85" />
              <rect x="394" y="340" width="42" height="80" fill="#0F172A" />
            </g>
            {/* House 3 */}
            <g>
              <polygon points="565,270 645,215 725,270" fill="#312E81" />
              <rect x="580" y="270" width="130" height="160" fill="#1E293B" stroke="#475569" strokeWidth="2" />
              <rect x="605" y="295" width="28" height="28" fill="#FBBF24" fillOpacity="0.7" />
              <rect x="656" y="295" width="28" height="28" fill="#FBBF24" fillOpacity="0.7" />
            </g>
          </svg>

          {/* Rising Floodwater Plane */}
          <div
            className="absolute inset-x-0 bottom-0 z-20 transition-all duration-100 ease-linear overflow-hidden"
            style={{ height: `${scene2WaterPct}%` }}
          >
            <div className="animate-wave-slow flex w-[200%] h-8 -mt-4">
              <svg viewBox="0 0 600 40" preserveAspectRatio="none" className="w-1/2 h-full">
                <path d="M0,20 C100,4 200,36 300,20 C400,4 500,36 600,20 L600,40 L0,40 Z" fill="#0284C7" fillOpacity="0.85" />
              </svg>
              <svg viewBox="0 0 600 40" preserveAspectRatio="none" className="w-1/2 h-full">
                <path d="M0,20 C100,4 200,36 300,20 C400,4 500,36 600,20 L600,40 L0,40 Z" fill="#0284C7" fillOpacity="0.85" />
              </svg>
            </div>
            <div className="w-full h-full bg-gradient-to-b from-[#0284C7]/85 to-[#1E1B4B]/95" />
          </div>
        </div>

        {/* ============================================================
            SCENE 3 (6 - 10s): Orange Rescue Boat + Waves + 3 People Rescued
        ============================================================ */}
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            currentScene.index === 3 ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-[#09122A] via-[#131F48] to-[#0B1B3E]" />

          {/* Moving Orange Rescue Boat with Team Helping 3 People */}
          <div
            className="absolute bottom-[28%] z-20 transition-all duration-75 ease-linear"
            style={{
              left: `${boatLeftPct}%`,
              transform: `translateY(${Math.sin(sceneProgress * Math.PI * 6) * 4}px)`,
            }}
          >
            <svg width="210" height="86" viewBox="0 0 210 86" fill="none" className="w-36 sm:w-52 h-auto">
              {/* Searchlight Beam */}
              <polygon points="178,36 210,16 210,58" fill="#38BDF8" fillOpacity="0.28" />
              {/* Orange Inflatable Boat Hull */}
              <path
                d="M16 56 L174 56 L194 40 L166 36 L28 36 L16 56Z"
                fill="#F97316"
                stroke="#FED7AA"
                strokeWidth="2.5"
              />
              <rect x="24" y="44" width="144" height="6" rx="3" fill="#EA580C" />
              {/* Rescue Team Members (2) in Neon Vests */}
              <circle cx="48" cy="24" r="6" fill="#FDE68A" />
              <rect x="41" y="30" width="14" height="10" rx="3" fill="#38BDF8" />
              <circle cx="152" cy="24" r="6" fill="#FDE68A" />
              <rect x="145" y="30" width="14" height="10" rx="3" fill="#38BDF8" />
              {/* 3 Rescued Citizens */}
              <circle cx="78" cy="25" r="5.5" fill="#F8FAFC" />
              <rect x="72" y="31" width="12" height="9" rx="2" fill="#A78BFA" />
              <circle cx="102" cy="25" r="5.5" fill="#F8FAFC" />
              <rect x="96" y="31" width="12" height="9" rx="2" fill="#A78BFA" />
              <circle cx="126" cy="27" r="5" fill="#F8FAFC" />
              <rect x="120" y="32" width="12" height="8" rx="2" fill="#A78BFA" />
              {/* Beacon Light */}
              <circle cx="168" cy="30" r="4" fill="#EF4444" />
            </svg>
          </div>

          {/* Rolling Flood Waves */}
          <div className="absolute inset-x-0 bottom-0 h-[36%] z-20 overflow-hidden">
            <div className="animate-wave-slow flex w-[200%] h-10 -mt-2">
              <svg viewBox="0 0 600 40" preserveAspectRatio="none" className="w-1/2 h-full">
                <path d="M0,20 C75,6 150,34 225,20 C300,6 375,34 450,20 C525,6 565,28 600,20 L600,40 L0,40 Z" fill="#0369A1" />
              </svg>
              <svg viewBox="0 0 600 40" preserveAspectRatio="none" className="w-1/2 h-full">
                <path d="M0,20 C75,6 150,34 225,20 C300,6 375,34 450,20 C525,6 565,28 600,20 L600,40 L0,40 Z" fill="#0369A1" />
              </svg>
            </div>
            <div className="w-full h-full bg-gradient-to-b from-[#0369A1] to-[#081330]" />
          </div>
        </div>

        {/* ============================================================
            SCENE 4 (10 - 13s): Drone Flying + ISRO Satellite Scanning from Sky
        ============================================================ */}
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            currentScene.index === 4 ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-[#030715] via-[#0B173D] to-[#081129]" />

          {/* ISRO Satellite + SAR Scan Beam */}
          <svg viewBox="0 0 800 450" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
            {/* Stars */}
            <g fill="#E2E8F0" fillOpacity="0.6">
              <circle cx="90" cy="48" r="1.5" />
              <circle cx="210" cy="34" r="1.5" />
              <circle cx="340" cy="60" r="1.2" />
              <circle cx="520" cy="36" r="1.5" />
              <circle cx="710" cy="70" r="1.8" />
            </g>

            {/* Satellite SAR Cone */}
            <polygon
              points={`640,76 ${220 + sceneProgress * 220},380 ${380 + sceneProgress * 220},380`}
              fill="#38BDF8"
              fillOpacity="0.16"
            />
            <line
              x1="640"
              y1="76"
              x2={300 + sceneProgress * 220}
              y2="380"
              stroke="#38BDF8"
              strokeWidth="1.5"
              strokeDasharray="6 4"
            />

            {/* ISRO Satellite */}
            <g transform="translate(600, 42)">
              <rect x="0" y="14" width="26" height="12" rx="2" fill="#3B82F6" stroke="#93C5FD" strokeWidth="1" />
              <rect x="54" y="14" width="26" height="12" rx="2" fill="#3B82F6" stroke="#93C5FD" strokeWidth="1" />
              <rect x="28" y="8" width="24" height="24" rx="4" fill="#E2E8F0" />
              <circle cx="40" cy="34" r="4" fill="#38BDF8" />
            </g>

            {/* Scanned Chennai Terrain Grid */}
            <g stroke="#38BDF8" strokeOpacity="0.25" strokeWidth="1">
              <line x1="0" y1="340" x2="800" y2="340" />
              <line x1="0" y1="375" x2="800" y2="375" />
              <line x1="0" y1="410" x2="800" y2="410" />
            </g>
            {/* Target Lock Reticle */}
            <g transform={`translate(${280 + sceneProgress * 220}, 355)`}>
              <circle cx="0" cy="0" r="24" fill="none" stroke="#38BDF8" strokeWidth="2" />
              <circle cx="0" cy="0" r="6" fill="#A78BFA" />
            </g>
          </svg>

          {/* Flying AI Vision Drone */}
          <div
            className="absolute top-[24%] z-20 transition-all duration-75 ease-linear"
            style={{
              left: `${droneLeftPct}%`,
              transform: `translateY(${Math.sin(sceneProgress * Math.PI * 4) * 6}px)`,
            }}
          >
            <svg width="96" height="56" viewBox="0 0 96 56" fill="none">
              <polygon points="48,30 16,56 80,56" fill="#A78BFA" fillOpacity="0.22" />
              <line x1="18" y1="16" x2="78" y2="16" stroke="#CBD5E1" strokeWidth="3" />
              <ellipse cx="18" cy="12" rx="14" ry="3" fill="#38BDF8" />
              <ellipse cx="78" cy="12" rx="14" ry="3" fill="#38BDF8" />
              <rect x="34" y="14" width="28" height="12" rx="5" fill="#6D28D9" stroke="#C4B5FD" strokeWidth="1.5" />
              <circle cx="48" cy="24" r="3.5" fill="#38BDF8" />
            </svg>
          </div>
        </div>

        {/* ============================================================
            SCENE 5 (13 - 15s): People Reaching Shelter, Food Packets, Green Tick
        ============================================================ */}
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            currentScene.index === 5 ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
          }`}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A1738] via-[#0F244D] to-[#08192C]" />

          <svg viewBox="0 0 800 450" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
            {/* Dry Ground */}
            <rect x="0" y="325" width="800" height="125" fill="#0F172A" />
            {/* Relief Shelter Building */}
            <polygon points="150,180 330,110 510,180" fill="#4338CA" />
            <rect x="175" y="180" width="310" height="145" fill="#1E293B" stroke="#60A5FA" strokeWidth="2" />
            <rect x="295" y="240" width="70" height="85" fill="#0EA5E9" fillOpacity="0.3" stroke="#38BDF8" strokeWidth="2" />
            <text x="330" y="160" fill="#F8FAFC" fontSize="18" fontWeight="700" textAnchor="middle" fontFamily="Outfit">
              RELIEF SHELTER
            </text>

            {/* People Reaching Shelter Safely */}
            {[80, 118, 225, 255].map((px, idx) => (
              <g key={px} transform={`translate(${px + sceneProgress * 22}, 288)`}>
                <circle cx="0" cy="0" r="8" fill="#FDE68A" />
                <rect x="-7" y="9" width="14" height="24" rx="4" fill={idx % 2 === 0 ? '#38BDF8' : '#A78BFA'} />
              </g>
            ))}

            {/* Food Packets Distribution */}
            {[555, 605, 655].map((fx, i) => (
              <g
                key={fx}
                transform={`translate(${fx}, ${265 - Math.sin((sceneProgress + i * 0.2) * Math.PI) * 14})`}
              >
                <rect x="0" y="0" width="32" height="24" rx="4" fill="#F59E0B" stroke="#FDE68A" strokeWidth="1.5" />
                <line x1="6" y1="12" x2="26" y2="12" stroke="#78350F" strokeWidth="2" />
              </g>
            ))}
          </svg>

          {/* Animated Green Tick Emblem */}
          <div className="absolute top-16 right-8 sm:right-14 z-20 flex items-center gap-2 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 px-4 py-2.5 backdrop-blur-md">
            <CheckCircle2 className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-400" />
            <span className="font-display font-bold text-emerald-200 text-xs sm:text-sm">
              ALL SAFE
            </span>
          </div>
        </div>

        {/* Bottom Caption + Video Player Controls */}
        <div className="absolute bottom-0 inset-x-0 z-30 bg-gradient-to-t from-black/90 via-black/70 to-transparent px-4 sm:px-6 pt-8 pb-3.5 space-y-2.5">
          {/* Dynamic Scene Text Caption */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-display text-sm sm:text-lg font-bold text-white drop-shadow">
              {currentScene.caption}
            </p>
            <span className="font-mono text-[11px] sm:text-xs text-slate-300 tabular-nums">
              {formatTime(currentTime)} / 00:15
            </span>
          </div>

          {/* Seekable Progress Bar with 5 Scene Segments */}
          <div
            role="slider"
            tabIndex={0}
            aria-label="Video playback progress"
            aria-valuemin={0}
            aria-valuemax={TOTAL_DURATION}
            aria-valuenow={Math.round(currentTime)}
            onClick={handleSeekClick}
            className="relative h-2.5 w-full rounded-full bg-white/15 cursor-pointer overflow-hidden group"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6D28D9] via-[#3B82F6] to-[#00A3FF] transition-[width] duration-75"
              style={{ width: `${overallPct}%` }}
            />
          </div>

          {/* Controls Row: Play/Pause, Replay, Scene Jump Pills */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="min-h-[36px] px-3.5 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] hover:opacity-95 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    {t('Pause', 'நிறுத்து')}
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    {t('Play', 'இயக்கு')}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleReplay}
                className="min-h-[36px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t('Replay', 'மீண்டும்')}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1">
              {SCENES.map((s) => (
                <button
                  key={s.index}
                  type="button"
                  onClick={() => setCurrentTime(s.start + 0.05)}
                  className={`px-2 py-1 rounded-lg text-[10px] sm:text-[11px] font-medium cursor-pointer transition-colors ${
                    currentScene.index === s.index
                      ? 'bg-sky-400/25 text-sky-200 border border-sky-400/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {s.index}. {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
