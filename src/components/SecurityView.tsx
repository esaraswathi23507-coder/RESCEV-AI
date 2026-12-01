import React, { useState } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  Radio,
  PhoneCall,
  MapPin,
  ShieldAlert,
  Navigation,
  PhoneOff,
  Camera,
  Clock,
} from 'lucide-react';
import { INITIAL_RESCUE_TEAMS, RescueTeamUnit } from '../data/chennaiFloodData';
import { useLanguage } from '../i18n/LanguageContext';
import { UploadedMediaItem } from './PhotoUploadWidget';

interface SecurityViewProps {
  onBack: () => void;
  situationPhotos?: UploadedMediaItem[];
}

export const SecurityView: React.FC<SecurityViewProps> = ({
  onBack,
  situationPhotos = [],
}) => {
  const { t } = useLanguage();
  const [teams, setTeams] = useState<RescueTeamUnit[]>(INITIAL_RESCUE_TEAMS);
  const [liveLocationOn, setLiveLocationOn] = useState<boolean>(true);
  const [calling112, setCalling112] = useState<boolean>(false);
  const [selectedTeamId, setSelectedTeamId] = useState<string>('team-d');

  const handleToggleTeamSos = (teamId: string) => {
    setTeams((prev) =>
      prev.map((team) =>
        team.id === teamId
          ? {
              ...team,
              status: team.status === 'SOS' ? 'NEED BACKUP' : 'SOS',
              lastPing: 'Just now',
            }
          : team
      )
    );
  };

  return (
    <div className="space-y-6">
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
              {t('Rescue Team Security', 'மீட்பு குழு பாதுகாப்பு')}
            </h1>
            <p className="text-sm text-slate-300">
              {t(
                'Live field responder telemetry, GPS beacon status, and emergency backup dispatch.',
                'மீட்பு குழுக்களின் நேரடி GPS நிலை மற்றும் அவசர உதவி.'
              )}
            </p>
          </div>
        </div>

        {/* Live Location Toggle & Emergency Contact 112 */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setLiveLocationOn((v) => !v)}
            aria-pressed={liveLocationOn}
            className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold border flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap ${
              liveLocationOn
                ? 'bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] border-sky-400/50 text-white'
                : 'bg-[#0E1734] border-white/15 text-slate-300 hover:text-white'
            }`}
          >
            <Navigation className={`w-4 h-4 ${liveLocationOn ? 'animate-pulse' : ''}`} />
            {t('Live Location', 'நேரடி இருப்பிடம்')}: {liveLocationOn ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() => setCalling112((v) => !v)}
            className={`min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap ${
              calling112
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-950/50'
            }`}
          >
            {calling112 ? (
              <>
                <PhoneOff className="w-4 h-4" />
                {t('End 112 Call', '112 அழைப்பை நிறுத்து')}
              </>
            ) : (
              <>
                <PhoneCall className="w-4 h-4" />
                {t('Emergency Contact 112', 'அவசர தொடர்பு 112')}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Active 112 Dispatch Call Banner */}
      {calling112 && (
        <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/40 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="relative flex h-3 w-3 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-85" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400" />
            </span>
            <div>
              <p className="font-display font-bold text-white text-sm">
                Connected to Emergency Command 112 · Tamil Nadu SDRF
              </p>
              <p className="text-xs text-emerald-200">
                Sharing encrypted GPS coordinates for Team B Velachery &amp; Team D Adyar.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCalling112(false)}
            className="min-h-[38px] px-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer"
          >
            Disconnect
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Animated Tactical Team Map */}
        <div className="lg:col-span-5 rounded-3xl bg-[#0D1631] border border-indigo-400/20 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-sky-400" />
              Live Team GPS Tracker
            </h2>
            <span className="text-xs text-slate-400">
              {liveLocationOn ? 'Live tracking active' : 'Tracking paused'}
            </span>
          </div>

          <div className="relative rounded-2xl bg-[#060B1A] border border-white/10 overflow-hidden aspect-[4/3]">
            <svg viewBox="0 0 100 100" className="w-full h-full" role="img" aria-label="Animated rescue team patrol map">
              <defs>
                <linearGradient id="sec-coast" x1="75" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#0C244E" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#071530" stopOpacity="0.95" />
                </linearGradient>
              </defs>

              <g stroke="#1E293B" strokeWidth="0.25" strokeDasharray="1 1">
                <line x1="0" y1="25" x2="100" y2="25" />
                <line x1="0" y1="50" x2="100" y2="50" />
                <line x1="0" y1="75" x2="100" y2="75" />
                <line x1="25" y1="0" x2="25" y2="100" />
                <line x1="50" y1="0" x2="50" y2="100" />
                <line x1="75" y1="0" x2="75" y2="100" />
              </g>

              <path
                d="M78 0 C76 22, 74 44, 71 65 C69 80, 68 92, 67 100 L100 100 L100 0 Z"
                fill="url(#sec-coast)"
              />
              <path
                d="M12 42 C32 45, 52 46, 73 44"
                fill="none"
                stroke="#60A5FA"
                strokeOpacity="0.4"
                strokeWidth="0.8"
              />
              <path
                d="M14 84 C32 76, 48 67, 71 63"
                fill="none"
                stroke="#818CF8"
                strokeOpacity="0.5"
                strokeWidth="1"
              />

              {teams.map((team, idx) => {
                const color =
                  team.status === 'SOS'
                    ? '#EF4444'
                    : team.status === 'NEED BACKUP'
                    ? '#F97316'
                    : '#22C55E';
                const animName =
                  idx === 0
                    ? 'team-patrol-a'
                    : idx === 1
                    ? 'team-patrol-b'
                    : idx === 2
                    ? 'team-patrol-c'
                    : 'team-patrol-b';

                return (
                  <g
                    key={team.id}
                    onClick={() => setSelectedTeamId(team.id)}
                    style={
                      liveLocationOn
                        ? { animation: `${animName} ${4.5 + idx * 0.8}s ease-in-out infinite` }
                        : undefined
                    }
                    className="cursor-pointer"
                  >
                    {liveLocationOn && (
                      <circle
                        cx={team.coords.x}
                        cy={team.coords.y}
                        r={team.status === 'SOS' ? 8 : 5.5}
                        fill={color}
                        fillOpacity={team.status === 'SOS' ? '0.28' : '0.16'}
                        className={team.status === 'SOS' ? 'animate-ping' : ''}
                      />
                    )}
                    <circle
                      cx={team.coords.x}
                      cy={team.coords.y}
                      r={selectedTeamId === team.id ? 3.5 : 2.8}
                      fill={color}
                      stroke="#060B1A"
                      strokeWidth="0.8"
                    />
                    <text
                      x={team.coords.x}
                      y={team.coords.y - 4.8}
                      fill="#F8FAFC"
                      fontSize="3.1"
                      fontWeight="700"
                      fontFamily="Plus Jakarta Sans"
                      textAnchor="middle"
                    >
                      {team.teamName.split(' ').slice(0, 2).join(' ')}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 pt-1">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
              SAFE
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
              NEED BACKUP
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
              SOS
            </span>
          </div>
        </div>

        {/* Right: 4 Rescue Team Cards */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {teams.map((team) => {
            const isSos = team.status === 'SOS';
            const isBackup = team.status === 'NEED BACKUP';
            const isSafe = team.status === 'SAFE';

            return (
              <div
                key={team.id}
                className={`rounded-2xl bg-[#0E1734] border p-5 flex flex-col justify-between space-y-4 transition-all ${
                  isSos
                    ? 'border-red-500/70 shadow-lg shadow-red-950/40'
                    : isBackup
                    ? 'border-orange-400/50'
                    : 'border-white/10'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-slate-400">
                      {team.boatId} · {team.members} crew
                    </span>

                    <div className="flex items-center gap-2">
                      {isSos && (
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-90" />
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500" />
                        </span>
                      )}
                      {isBackup && (
                        <span className="w-2.5 h-2.5 rounded-full bg-orange-400 animate-pulse" />
                      )}
                      {isSafe && (
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                      )}

                      <span
                        className={`text-xs font-bold ${
                          isSos
                            ? 'text-red-400 animate-pulse'
                            : isBackup
                            ? 'text-orange-300'
                            : 'text-emerald-400'
                        }`}
                      >
                        {team.status}
                      </span>
                    </div>
                  </div>

                  <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                    <ShieldCheck
                      className={`w-5 h-5 shrink-0 ${
                        isSos
                          ? 'text-red-400'
                          : isBackup
                          ? 'text-orange-300'
                          : 'text-emerald-400'
                      }`}
                    />
                    {team.teamName}
                  </h3>

                  <p className="text-xs text-slate-300 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                    {team.zoneName}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400">
                    Last GPS ping: {team.lastPing}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleTeamSos(team.id)}
                    className={`flex-1 min-h-[42px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      isSos
                        ? 'bg-red-600 hover:bg-red-500 text-white'
                        : 'bg-red-500/15 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/30'
                    }`}
                  >
                    <ShieldAlert className="w-4 h-4" />
                    {isSos ? 'SOS Active (Clear)' : 'Trigger Team SOS'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Team Dashboard: Live Victim Situation Photos from Live Rescue Tracking */}
      <section className="rounded-3xl bg-[#0D1631] border border-sky-400/25 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Camera className="w-5 h-5 text-sky-400 shrink-0" />
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Team Dashboard · Live Victim Situation Photos
              </h2>
              <p className="text-xs text-slate-400">
                Live photos of water level &amp; house condition uploaded by citizens in Danger Zone
              </p>
            </div>
          </div>
          <span className="font-mono text-xs text-emerald-300 tabular-nums">
            {situationPhotos.length} live uploads
          </span>
        </div>

        {situationPhotos.length === 0 ? (
          <p className="text-xs sm:text-sm text-slate-400 rounded-2xl border border-dashed border-white/10 p-4">
            No victim situation photos uploaded yet. Photos shared in Live Rescue Tracking appear automatically in this Team Dashboard.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {situationPhotos.map((photo) => (
              <div
                key={photo.id}
                className="rounded-2xl bg-[#070D1F] border border-emerald-400/35 overflow-hidden"
              >
                {photo.isVideo ? (
                  <video src={photo.dataUrl} controls className="w-full h-40 object-cover" />
                ) : (
                  <img
                    src={photo.dataUrl}
                    alt={photo.caption || 'Victim situation photo'}
                    className="w-full h-40 object-cover"
                  />
                )}
                <div className="p-3 space-y-1">
                  <p className="text-xs font-semibold text-white">
                    {photo.caption || 'Velachery Danger Zone · Live water level'}
                  </p>
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span className="text-emerald-300 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      Team A · Velachery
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
      </section>
    </div>
  );
};
