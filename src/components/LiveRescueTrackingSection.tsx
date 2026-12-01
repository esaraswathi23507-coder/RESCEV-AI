import React, { useEffect, useState } from 'react';
import {
  PhoneCall,
  Navigation,
  MapPin,
  Radio,
  ShieldAlert,
  CheckCircle2,
  Bell,
  LocateFixed,
  Camera,
  Clock,
  MessageSquare,
  Send,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { PhotoUploadWidget, UploadedMediaItem } from './PhotoUploadWidget';

export interface RescueChatMessage {
  id: string;
  sender: 'Victim' | 'Team A';
  text: string;
  time: string;
}

export const INITIAL_RESCUE_CHAT: RescueChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'Victim',
    text: 'Boat eppo varum?',
    time: '9:12 PM',
  },
  {
    id: 'msg-2',
    sender: 'Team A',
    text: '5 mins la varom, mela madi la irunga',
    time: '9:13 PM',
  },
  {
    id: 'msg-3',
    sender: 'Victim',
    text: 'Okay, thanks',
    time: '9:13 PM',
  },
];

interface LiveUnit {
  id: string;
  team: string;
  vehicleLabel: string;
  emoji: string;
  zone: string;
  status: string;
  etaLabel: string;
  etaMinutes: number;
  dotColor: string;
  badgeClass: string;
  start: { x: number; y: number };
  end: { x: number; y: number };
}

const LIVE_UNITS: LiveUnit[] = [
  {
    id: 'unit-a',
    team: 'Team A',
    vehicleLabel: 'Boat',
    emoji: '🚤',
    zone: 'Velachery',
    status: 'Moving',
    etaLabel: 'Reached in 8 mins',
    etaMinutes: 8,
    dotColor: '#22C55E',
    badgeClass: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/15',
    start: { x: 24, y: 66 },
    end: { x: 52, y: 69 },
  },
  {
    id: 'unit-b',
    team: 'Team B',
    vehicleLabel: 'Boat',
    emoji: '🚤',
    zone: 'Tambaram',
    status: 'Moving',
    etaLabel: 'Reached in 12 mins',
    etaMinutes: 12,
    dotColor: '#F97316',
    badgeClass: 'text-orange-300 border-orange-400/40 bg-orange-500/15',
    start: { x: 14, y: 84 },
    end: { x: 34, y: 78 },
  },
  {
    id: 'unit-c',
    team: 'Team C',
    vehicleLabel: 'NDRF Truck',
    emoji: '🚚',
    zone: 'Adyar',
    status: 'On Way',
    etaLabel: 'Reached in 15 mins',
    etaMinutes: 15,
    dotColor: '#38BDF8',
    badgeClass: 'text-sky-300 border-sky-400/40 bg-sky-500/15',
    start: { x: 46, y: 44 },
    end: { x: 64, y: 58 },
  },
  {
    id: 'unit-d',
    team: 'Team D',
    vehicleLabel: 'Army Helicopter',
    emoji: '🚁',
    zone: 'Perumbakkam',
    status: 'Flying',
    etaLabel: 'Reached in 5 mins',
    etaMinutes: 5,
    dotColor: '#A78BFA',
    badgeClass: 'text-violet-300 border-violet-400/40 bg-violet-500/15',
    start: { x: 74, y: 84 },
    end: { x: 52, y: 69 },
  },
];

interface LiveRescueTrackingSectionProps {
  situationPhotos?: UploadedMediaItem[];
  onSituationPhotosChange?: React.Dispatch<React.SetStateAction<UploadedMediaItem[]>>;
  chatMessages?: RescueChatMessage[];
  onChatMessagesChange?: React.Dispatch<React.SetStateAction<RescueChatMessage[]>>;
}

const VICTIM_PIN = { x: 52, y: 69 };

export const LiveRescueTrackingSection: React.FC<LiveRescueTrackingSectionProps> = ({
  situationPhotos: externalPhotos,
  onSituationPhotosChange,
  chatMessages: externalChatMessages,
  onChatMessagesChange,
}) => {
  const { t } = useLanguage();
  const [etaSeconds, setEtaSeconds] = useState<number>(8 * 60); // 08:00 live countdown
  const [animProgress, setAnimProgress] = useState<number>(0.35);
  const [trackedUnitId, setTrackedUnitId] = useState<string>('unit-a');
  const [signalSentCount, setSignalSentCount] = useState<number>(0);
  const [locationShared, setLocationShared] = useState<boolean>(true);
  const [rescueStep, setRescueStep] = useState<1 | 2 | 3>(2); // 1=Started, 2=Reached Your Street, 3=Rescued You
  const [localPhotos, setLocalPhotos] = useState<UploadedMediaItem[]>([]);
  const situationPhotos = externalPhotos ?? localPhotos;
  const setSituationPhotos = onSituationPhotosChange ?? setLocalPhotos;
  const [localChat, setLocalChat] = useState<RescueChatMessage[]>(INITIAL_RESCUE_CHAT);
  const chatMessages = externalChatMessages ?? localChat;
  const setChatMessages = onChatMessagesChange ?? setLocalChat;
  const [chatInput, setChatInput] = useState<string>('');
  const [teamTyping, setTeamTyping] = useState<boolean>(false);
  const [conditionNote, setConditionNote] = useState<string>(
    'Ground floor submerged 3.5ft · Family waiting on 1st floor'
  );

  // Live ticking ETA countdown timer (every 1s)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setEtaSeconds((prev) => (prev > 15 ? prev - 1 : 8 * 60));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Smooth live movement loop for boats, truck & flying helicopter
  useEffect(() => {
    const mover = window.setInterval(() => {
      setAnimProgress((prev) => (prev >= 1 ? 0.05 : Number((prev + 0.012).toFixed(3))));
    }, 80);
    return () => window.clearInterval(mover);
  }, []);

  const mins = Math.floor(etaSeconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = (etaSeconds % 60).toString().padStart(2, '0');

  // Dynamic distance readout around 800m -> 500m
  const distanceMeters = Math.max(320, Math.round(800 - animProgress * 360));

  const handleSendSignal = () => {
    setSignalSentCount((c) => c + 1);
  };

  const handleTrackMyTeam = () => {
    setTrackedUnitId('unit-a');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = chatInput.trim();
    if (!clean) return;
    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const userMsg: RescueChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'Victim',
      text: clean,
      time: nowTime,
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setTeamTyping(true);

    window.setTimeout(() => {
      const lower = clean.toLowerCase();
      let replyText = 'Roger, Boat TN-07 approaching your street now. Keep phone light ON.';
      if (lower.includes('where') || lower.includes('enga') || lower.includes('eppo') || lower.includes('time')) {
        replyText = 'Velachery Bypass cross panni 400m la varom, safe ah irunga!';
      } else if (lower.includes('water') || lower.includes('food') || lower.includes('child') || lower.includes('elder')) {
        replyText = 'Life jackets, drinking water & first-aid kit boat la ready ah iruku.';
      }
      setChatMessages((prev) => [
        ...prev,
        {
          id: `msg-team-${Date.now()}`,
          sender: 'Team A',
          text: replyText,
          time: new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          }),
        },
      ]);
      setTeamTyping(false);
    }, 950);
  };

  return (
    <section
      aria-labelledby="live-rescue-tracking-heading"
      className="rounded-3xl bg-gradient-to-br from-[#0F1B3E] via-[#0B1430] to-[#16133B] border border-indigo-400/25 p-5 sm:p-6 space-y-6 shadow-2xl shadow-black/40"
    >
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-rose-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-red-950/50">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2
              id="live-rescue-tracking-heading"
              className="font-display text-lg sm:text-2xl font-extrabold text-white"
            >
              {t(
                'LIVE RESCUE TRACKING - For People in Danger Zone',
                'நேரடி மீட்பு கண்காணிப்பு - ஆபத்து பகுதியில் உள்ளவர்களுக்கு'
              )}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              {t(
                'Real-time boat, NDRF truck & Army helicopter tracking with live victim ETA.',
                'படகு, NDRF வாகனம் மற்றும் ராணுவ ஹெலிகாப்டரின் நேரடி வருகை நேரம்.'
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 px-3 py-1.5 rounded-xl tabular-nums">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>ETA {mins}:{secs}</span>
        </div>
      </div>

      {/* Live Proximity Notification Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-[#5B3DF5]/25 via-[#3B66F5]/25 to-[#00A3FF]/20 border border-sky-400/40 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-white">
          <Bell className="w-4 h-4 text-sky-300 animate-bounce shrink-0" />
          <span>Team A is 500m away from you!</span>
        </div>
        <span className="text-[11px] font-mono text-sky-200 tabular-nums">
          Live GPS Distance: {distanceMeters}m
        </span>
      </div>

      {/* 2. FOR VICTIM - MY RESCUE STATUS CARD (Top Big Card) */}
      <div className="rounded-3xl bg-[#070E24] border border-sky-400/35 p-5 sm:p-6 space-y-5 shadow-xl shadow-black/40">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
              {t('My Rescue Status', 'எனது மீட்பு நிலை')}
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {t('Your Rescue Team is Coming!', 'உங்கள் மீட்புக் குழு வருகிறது!')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300">
              <strong className="text-white">Team A</strong> · Boat No.{' '}
              <strong className="font-mono text-sky-300">TN-07</strong> ·{' '}
              <strong className="font-mono text-amber-300">800m Away</strong> · ETA{' '}
              <strong className="font-mono text-emerald-300 tabular-nums">
                8 mins ({mins}:{secs})
              </strong>
            </p>
            <p className="text-xs sm:text-sm text-slate-300">
              Driver: <strong className="text-white">Ravi</strong> · Phone:{' '}
              <strong className="font-mono text-white">98765 43210</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="tel:9876543210"
              className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-lg shadow-emerald-950/50 whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4 animate-pulse" />
              CALL · 98765 43210
            </a>
          </div>
        </div>

        {/* Animated Progress Bar: Team started -> Reached Your Street -> Rescued You */}
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-semibold">
            <button
              type="button"
              onClick={() => setRescueStep(1)}
              className={`cursor-pointer ${rescueStep >= 1 ? 'text-emerald-300' : 'text-slate-500'}`}
            >
              1. Team started
            </button>
            <button
              type="button"
              onClick={() => setRescueStep(2)}
              className={`cursor-pointer ${rescueStep >= 2 ? 'text-sky-300' : 'text-slate-500'}`}
            >
              2. Reached Your Street
            </button>
            <button
              type="button"
              onClick={() => setRescueStep(3)}
              className={`cursor-pointer ${rescueStep >= 3 ? 'text-emerald-400' : 'text-slate-500'}`}
            >
              3. Rescued You
            </button>
          </div>

          <div className="h-3 w-full rounded-full bg-[#0D1631] border border-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-sky-400 to-[#5B3DF5] transition-all duration-500"
              style={{ width: rescueStep === 1 ? '32%' : rescueStep === 2 ? '68%' : '100%' }}
            />
          </div>
        </div>

        {/* Live Location Sharing + Action Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => setLocationShared((v) => !v)}
            className="flex items-center gap-2 text-xs font-medium text-emerald-300 cursor-pointer"
          >
            <LocateFixed className={`w-4 h-4 ${locationShared ? 'animate-pulse' : 'text-slate-500'}`} />
            <span>
              {locationShared
                ? 'Your location shared to Team'
                : 'Location sharing paused (tap to resume)'}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleTrackMyTeam}
              className="min-h-[42px] px-3.5 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] hover:opacity-95 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Navigation className="w-3.5 h-3.5" />
              Track My Team
            </button>

            <a
              href="tel:9876543210"
              className="min-h-[42px] px-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <PhoneCall className="w-3.5 h-3.5 text-emerald-300" />
              Call Rescue Team
            </a>

            <button
              type="button"
              onClick={handleSendSignal}
              className="min-h-[42px] px-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-red-950/60 animate-pulse cursor-pointer whitespace-nowrap"
            >
              <ShieldAlert className="w-4 h-4" />
              I am Still Here - Send Signal
            </button>
          </div>
        </div>

        {signalSentCount > 0 && (
          <div className="rounded-xl bg-red-500/15 border border-red-400/40 px-3.5 py-2 text-xs text-red-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-red-300 shrink-0" />
            <span>
              Beacon ping #{signalSentCount} sent to Team A (Boat TN-07) &amp; Control Room.
            </span>
          </div>
        )}

        {/* Victim Current Situation Photo Upload */}
        <div className="pt-2 space-y-2.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-slate-400 block mb-1">
              Water Level &amp; House Condition Note
            </span>
            <input
              type="text"
              value={conditionNote}
              onChange={(e) => setConditionNote(e.target.value)}
              placeholder="e.g., Water 4ft near entrance, 3 elders inside"
              className="w-full min-h-[40px] px-3.5 rounded-xl bg-[#0D1631] border border-white/10 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
            />
          </label>

          <PhotoUploadWidget
            title="📸 Upload Your Current Situation Photo"
            subtitle="Rescue team will see live photo of water level & house condition in Team Dashboard"
            items={situationPhotos}
            onAddItems={(newItems) =>
              setSituationPhotos((prev) =>
                [
                  ...prev,
                  ...newItems.map((item) => ({
                    ...item,
                    caption:
                      conditionNote.trim() || 'Velachery Danger Zone · Live water level',
                  })),
                ].slice(0, 3)
              )
            }
            onRemoveItem={(id) =>
              setSituationPhotos((prev) => prev.filter((item) => item.id !== id))
            }
            maxItems={3}
            allowVideo={true}
            successMessage="Photo Added ✅ - Live situation shared to Team A Dashboard"
          />
        </div>
      </div>

      {/* 1. LIVE MAP + 4 Moving Rescue Team Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Live Chennai Map with Blue Water Zones & 4 Moving Rescue Teams */}
        <div className="lg:col-span-6 rounded-2xl bg-[#070D1F] border border-white/10 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-sky-400" />
              Chennai Live Rescue Map
            </span>
            <span className="text-slate-400">Blue = Flooded Water Zones</span>
          </div>

          <div className="relative rounded-2xl bg-[#040814] border border-white/10 overflow-hidden aspect-[4/3]">
            <svg viewBox="0 0 100 100" className="w-full h-full" role="img" aria-label="Chennai live rescue tracking map">
              <defs>
                <linearGradient id="live-sea" x1="80" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#0C2A5C" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#071836" stopOpacity="0.98" />
                </linearGradient>
              </defs>

              {/* Map Grid */}
              <g stroke="#1E293B" strokeWidth="0.25" strokeDasharray="1 1">
                <line x1="0" y1="25" x2="100" y2="25" />
                <line x1="0" y1="50" x2="100" y2="50" />
                <line x1="0" y1="75" x2="100" y2="75" />
                <line x1="25" y1="0" x2="25" y2="100" />
                <line x1="50" y1="0" x2="50" y2="100" />
                <line x1="75" y1="0" x2="75" y2="100" />
              </g>

              {/* Bay of Bengal Coastline */}
              <path
                d="M80 0 C78 24, 76 48, 73 70 C71 84, 70 92, 69 100 L100 100 L100 0 Z"
                fill="url(#live-sea)"
              />

              {/* Blue Flooded Water Zones */}
              <ellipse cx="50" cy="69" rx="18" ry="11" fill="#0284C7" fillOpacity="0.32" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="0.4" />
              <ellipse cx="26" cy="80" rx="14" ry="9" fill="#0369A1" fillOpacity="0.3" stroke="#38BDF8" strokeOpacity="0.4" strokeWidth="0.4" />
              <ellipse cx="62" cy="56" rx="11" ry="7" fill="#0284C7" fillOpacity="0.28" stroke="#38BDF8" strokeOpacity="0.4" strokeWidth="0.4" />

              {/* Pulsing Danger Red Zone at Victim Location */}
              <circle
                cx={VICTIM_PIN.x}
                cy={VICTIM_PIN.y}
                r="9"
                fill="#EF4444"
                fillOpacity="0.22"
                className="animate-ping"
              />
              <circle
                cx={VICTIM_PIN.x}
                cy={VICTIM_PIN.y}
                r="3.2"
                fill="#EF4444"
                stroke="#FFFFFF"
                strokeWidth="0.8"
              />
              <text
                x={VICTIM_PIN.x}
                y={VICTIM_PIN.y + 6.8}
                fill="#FCA5A5"
                fontSize="2.8"
                fontWeight="700"
                textAnchor="middle"
              >
                You (Danger Zone)
              </text>

              {/* Dotted Route Lines + 4 Live Moving Rescue Teams */}
              {LIVE_UNITS.map((unit, idx) => {
                const offsetProgress = (animProgress + idx * 0.18) % 1;
                const cx = unit.start.x + (unit.end.x - unit.start.x) * offsetProgress;
                const cy = unit.start.y + (unit.end.y - unit.start.y) * offsetProgress;
                const isTracked = trackedUnitId === unit.id;

                return (
                  <g
                    key={unit.id}
                    onClick={() => setTrackedUnitId(unit.id)}
                    className="cursor-pointer"
                  >
                    {/* Dotted Route Line */}
                    <line
                      x1={unit.start.x}
                      y1={unit.start.y}
                      x2={unit.end.x}
                      y2={unit.end.y}
                      stroke={unit.dotColor}
                      strokeWidth={isTracked ? '1.1' : '0.6'}
                      strokeDasharray="1.8 1.5"
                      strokeOpacity={isTracked ? '0.95' : '0.55'}
                    />

                    {/* Moving Pulse Halo */}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isTracked ? '5.5' : '4'}
                      fill={unit.dotColor}
                      fillOpacity="0.25"
                    />
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isTracked ? '2.8' : '2.2'}
                      fill={unit.dotColor}
                      stroke="#040814"
                      strokeWidth="0.7"
                    />

                    {/* Vehicle Emoji + Label */}
                    <text x={cx + 3.4} y={cy + 1} fontSize="4.2">
                      {unit.emoji}
                    </text>
                    <text
                      x={cx}
                      y={cy - 3.8}
                      fill="#F8FAFC"
                      fontSize="2.7"
                      fontWeight="700"
                      textAnchor="middle"
                    >
                      {unit.team}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* 4 Live Rescue Team Status Cards + Team Dashboard Situation Photos */}
        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {LIVE_UNITS.map((unit) => {
              const isTracked = trackedUnitId === unit.id;
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => setTrackedUnitId(unit.id)}
                  className={`text-left rounded-2xl p-4 border transition-all cursor-pointer space-y-2.5 ${
                    isTracked
                      ? 'bg-[#121E46] border-sky-400/60 shadow-lg shadow-blue-950/40'
                      : 'bg-[#070D1F] hover:bg-[#0D1631] border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full animate-pulse"
                        style={{ backgroundColor: unit.dotColor }}
                      />
                      <span className="font-display font-bold text-white text-base">
                        {unit.team} · {unit.vehicleLabel} {unit.emoji}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">{unit.zone}</span>
                    <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold ${unit.badgeClass}`}>
                      {unit.status}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-emerald-300">
                      {unit.etaLabel}
                    </span>
                    <span className="text-sky-300 font-semibold">
                      {isTracked ? 'Tracking' : 'Track'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Team Dashboard: Live Victim Situation Photos */}
          <div className="rounded-2xl bg-[#070D1F] border border-sky-400/25 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-sky-400 shrink-0" />
                <h3 className="font-display font-bold text-white text-sm sm:text-base">
                  Team Dashboard · Live Victim Situation Photos
                </h3>
              </div>
              <span className="font-mono text-[11px] text-emerald-300 tabular-nums">
                {situationPhotos.length} synced
              </span>
            </div>

            {situationPhotos.length === 0 ? (
              <p className="text-xs text-slate-400 leading-relaxed border border-dashed border-white/10 rounded-xl p-3">
                Victim-uploaded photos of water level &amp; house condition appear live here for Team A (Boat TN-07) &amp; Control Room dispatchers.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {situationPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="rounded-xl bg-[#0E1734] border border-emerald-400/30 overflow-hidden"
                  >
                    {photo.isVideo ? (
                      <video
                        src={photo.dataUrl}
                        controls
                        className="w-full h-32 object-cover"
                      />
                    ) : (
                      <img
                        src={photo.dataUrl}
                        alt={photo.caption || 'Victim situation photo'}
                        className="w-full h-32 object-cover"
                      />
                    )}
                    <div className="p-2.5 space-y-1">
                      <p className="text-xs font-semibold text-white line-clamp-2">
                        {photo.caption || 'Velachery Danger Zone · Live water level'}
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                        <span className="flex items-center gap-1 text-emerald-300">
                          <MapPin className="w-3 h-3" />
                          Velachery · Boat TN-07
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {photo.timestamp}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. LIVE CHAT WITH RESCUE TEAM (Below Map) */}
      <div className="rounded-3xl bg-[#070E24] border border-emerald-400/30 p-4 sm:p-5 space-y-4 shadow-xl shadow-black/40">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-sky-500 flex items-center justify-center text-white shrink-0">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-white text-base sm:text-lg">
                {t('Live Chat with Rescue Team', 'மீட்பு குழுவுடன் நேரடி உரையாடல்')}
              </h3>
              <p className="text-xs text-slate-400">
                Boat TN-07 · Driver: Ravi · Direct Emergency Channel
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs font-bold text-emerald-300">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Team A is Online 🟢</span>
          </div>
        </div>

        {/* Chat Messages Feed */}
        <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
          {chatMessages.map((msg) => {
            const isVictim = msg.sender === 'Victim';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isVictim ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[11px] font-semibold text-slate-400 mb-1 px-1">
                  {msg.sender} · <span className="font-mono text-[10px]">{msg.time}</span>
                </span>
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                    isVictim
                      ? 'bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] text-white rounded-br-sm'
                      : 'bg-[#0E1734] border border-emerald-400/35 text-slate-100 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}

          {teamTyping && (
            <div className="flex items-center gap-2 text-xs text-emerald-300 px-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Team A is typing...</span>
            </div>
          )}
        </div>

        {/* Chat Input + Send Button */}
        <form onSubmit={handleSendChat} className="flex items-center gap-2.5 pt-2 border-t border-white/10">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Type message..."
            aria-label="Type message to rescue team"
            className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#0D1631] border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
          <button
            type="submit"
            disabled={!chatInput.trim()}
            className={`min-h-[46px] px-5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
              chatInput.trim()
                ? 'bg-gradient-to-r from-emerald-500 to-sky-500 hover:opacity-95 text-white cursor-pointer'
                : 'bg-white/10 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </section>
  );
};
