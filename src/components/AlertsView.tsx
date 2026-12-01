import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  MapPin,
  Clock,
  Volume2,
  VolumeX,
  AlertTriangle,
} from 'lucide-react';
import { INITIAL_ALERTS, LiveAlertItem } from '../data/chennaiFloodData';
import { useLanguage } from '../i18n/LanguageContext';
import { PhotoUploadWidget, UploadedMediaItem } from './PhotoUploadWidget';

interface AlertsViewProps {
  onBack: () => void;
  alerts?: LiveAlertItem[];
  onAlertsChange?: React.Dispatch<React.SetStateAction<LiveAlertItem[]>>;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  onBack,
  alerts: externalAlerts,
  onAlertsChange,
}) => {
  const { t } = useLanguage();
  const [localAlerts, setLocalAlerts] = useState<LiveAlertItem[]>(INITIAL_ALERTS);
  const alerts = externalAlerts ?? localAlerts;
  const setAlerts = onAlertsChange ?? setLocalAlerts;
  const [activeSirens, setActiveSirens] = useState<Record<string, boolean>>({});
  const [reportType, setReportType] = useState<'Road Blocked' | 'Tree Fallen' | 'Water Logged'>('Road Blocked');
  const [reportLocation, setReportLocation] = useState<string>('');
  const [reportPhotos, setReportPhotos] = useState<UploadedMediaItem[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<number | null>(null);

  const anySirenActive = Object.values(activeSirens).some(Boolean);

  const playBeepCycle = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(660, now + 0.18);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    } catch {
      // Audio playback blocked or unavailable in environment
    }
  };

  useEffect(() => {
    if (anySirenActive) {
      playBeepCycle();
      intervalRef.current = window.setInterval(playBeepCycle, 750);
    } else if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [anySirenActive]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  const toggleSiren = (id: string) => {
    setActiveSirens((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const stopAllSirens = () => {
    setActiveSirens({});
  };

  const handlePublishPhotoReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (reportPhotos.length === 0) return;
    const loc = reportLocation.trim() || 'Velachery Main Road, Chennai';
    const newAlert: LiveAlertItem = {
      id: `alt-user-${Date.now()}`,
      title: `${reportType} Reported`,
      time: `Just now · ${reportPhotos[0].timestamp}`,
      severity: reportType === 'Water Logged' ? 'HIGH' : 'MEDIUM',
      location: loc,
      description: `Citizen community photo report: ${reportType} observed at ${loc}.`,
      photoUrl: reportPhotos[0].dataUrl,
    };
    setAlerts((prev) => [newAlert, ...prev]);
    setReportLocation('');
    setReportPhotos([]);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Top Flashing Red LIVE ALERT Banner */}
      <div
        role="status"
        aria-live="polite"
        className="animate-banner-flash rounded-2xl border px-4 py-3.5 sm:px-5 flex flex-wrap items-center justify-between gap-3 shadow-lg shadow-red-950/50"
      >
        <div className="flex items-center gap-3">
          <span className="relative flex h-3.5 w-3.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-85" />
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-white" />
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display font-extrabold tracking-wider text-white text-sm sm:text-base">
              {t('LIVE ALERT', 'நேரடி எச்சரிக்கை')}
            </span>
            <span className="text-xs sm:text-sm text-red-100 font-medium">
              {t(
                'Chennai Basin Red Warning · Severe Waterlogging & Reservoir Discharge',
                'சென்னை படுகை சிவப்பு எச்சரிக்கை · கடும் வெள்ளம் & நீர்த்தேக்க திறப்பு'
              )}
            </span>
          </div>
        </div>

        {anySirenActive && (
          <button
            type="button"
            onClick={stopAllSirens}
            className="min-h-[36px] px-3 rounded-lg bg-black/30 hover:bg-black/45 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <VolumeX className="w-3.5 h-3.5" />
            {t('Mute All Sirens', 'அனைத்து சைரனும் நிறுத்து')}
          </button>
        )}
      </div>

      {/* Header */}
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
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            {t('Emergency Broadcast Alerts', 'அவசர ஒலிபரப்பு எச்சரிக்கைகள்')}
          </h1>
          <p className="text-sm text-slate-300">
            {t(
              'Real-time Chennai flood warnings with interactive siren audio beacon.',
              'சைரன் ஒலி எச்சரிக்கையுடன் கூடிய சென்னை நேரடி வெள்ள எச்சரிக்கைகள்.'
            )}
          </p>
        </div>
      </div>

      {/* Report with Photo Card */}
      <form
        onSubmit={handlePublishPhotoReport}
        className="rounded-3xl bg-[#0D1631] border border-indigo-400/25 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base sm:text-lg font-bold text-white">
              📸 Report with Photo
            </h2>
            <p className="text-xs text-slate-300">
              Upload road blocked, tree fallen, or water logged photos to alert nearby responders.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="grid grid-cols-3 gap-1.5">
            {(['Road Blocked', 'Tree Fallen', 'Water Logged'] as const).map((kind) => (
              <button
                key={kind}
                type="button"
                onClick={() => setReportType(kind)}
                className={`min-h-[42px] px-2 rounded-xl text-xs font-semibold border cursor-pointer transition-colors ${
                  reportType === kind
                    ? 'bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] border-sky-400/50 text-white'
                    : 'bg-[#070D1F] border-white/10 text-slate-300'
                }`}
              >
                {kind}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={reportLocation}
            onChange={(e) => setReportLocation(e.target.value)}
            placeholder="Location (e.g., Velachery 100ft Road)"
            className="h-11 px-3.5 rounded-xl bg-[#070D1F] border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </div>

        <PhotoUploadWidget
          title="Upload Road Blocked / Tree Fallen / Water Logged Photo"
          items={reportPhotos}
          onAddItems={(items) => setReportPhotos((p) => [...p, ...items].slice(0, 1))}
          onRemoveItem={(id) => setReportPhotos((p) => p.filter((x) => x.id !== id))}
          maxItems={1}
          successMessage="Photo ready — click Post Alert Photo to publish to feed"
        />

        <button
          type="submit"
          disabled={reportPhotos.length === 0}
          className={`min-h-[44px] px-5 rounded-xl text-xs font-bold transition-all ${
            reportPhotos.length > 0
              ? 'bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] text-white cursor-pointer hover:opacity-95'
              : 'bg-white/5 text-slate-500 cursor-not-allowed'
          }`}
        >
          Post Alert Photo to Feed
        </button>
      </form>

      {/* Alerts List */}
      <div className="space-y-3.5">
        {alerts.map((alert) => {
          const isSirenOn = Boolean(activeSirens[alert.id]);
          const isHigh = alert.severity === 'HIGH';
          const isMedium = alert.severity === 'MEDIUM';

          const severityStyles = isHigh
            ? 'text-red-400 border-red-500/35 bg-red-500/10'
            : isMedium
            ? 'text-amber-300 border-amber-500/35 bg-amber-500/10'
            : 'text-emerald-300 border-emerald-500/35 bg-emerald-500/10';

          return (
            <div
              key={alert.id}
              className={`rounded-2xl bg-[#0E1734] border p-4 sm:p-5 transition-all duration-200 ${
                isSirenOn
                  ? 'border-red-500 shadow-lg shadow-red-950/50 ring-2 ring-red-500/40'
                  : isHigh
                  ? 'border-red-500/35'
                  : 'border-white/10'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {isHigh && (
                      <span className="relative flex h-2.5 w-2.5 shrink-0">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-85" />
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-md border text-[11px] font-bold tracking-wide ${severityStyles}`}
                    >
                      {alert.severity}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1 font-mono tabular-nums">
                      <Clock className="w-3.5 h-3.5" />
                      {alert.time}
                    </span>
                  </div>

                  <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
                    {isHigh && <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />}
                    {alert.title}
                  </h2>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {alert.description}
                  </p>

                  <p className="text-xs text-sky-300 font-medium flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    {alert.location}
                  </p>

                  {alert.photoUrl && (
                    <div className="pt-2">
                      <img
                        src={alert.photoUrl}
                        alt={`${alert.title} at ${alert.location}`}
                        className="w-full max-w-md h-44 object-cover rounded-xl border border-white/15"
                      />
                    </div>
                  )}
                </div>

                {/* Siren ON/OFF Button */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleSiren(alert.id)}
                    aria-pressed={isSirenOn}
                    className={`min-h-[46px] min-w-[138px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                      isSirenOn
                        ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-900/50 animate-pulse'
                        : 'bg-[#070D1F] hover:bg-white/10 text-slate-200 border border-white/15'
                    }`}
                  >
                    {isSirenOn ? (
                      <>
                        <Volume2 className="w-4 h-4" />
                        Siren ON
                      </>
                    ) : (
                      <>
                        <BellRing className="w-4 h-4 text-slate-400" />
                        Siren OFF
                      </>
                    )}
                  </button>
                  <span className="text-[11px] text-slate-400">
                    {isSirenOn ? 'Audio beacon active' : 'Tap to sound alarm'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
