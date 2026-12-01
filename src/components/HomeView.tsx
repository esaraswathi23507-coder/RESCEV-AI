import React, { useState } from 'react';
import {
  ShieldAlert,
  LifeBuoy,
  HandHeart,
  Radio,
  CloudRain,
  Waves,
  ArrowRight,
  Wind,
  Droplets,
  MapPin,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';
import {
  CHENNAI_ZONES,
  HOURLY_RAINFALL,
  NavTab,
  RESERVOIRS,
} from '../data/chennaiFloodData';
import { LiveFloodAnimation } from './LiveFloodAnimation';
import { FloodPredictionSection } from './FloodPredictionSection';
import { EmergencyContactsSection } from './EmergencyContactsSection';
import { RiverClimateAlertsSection } from './RiverClimateAlertsSection';
import { VoiceSosSection, VoiceSosDraft } from './VoiceSosSection';
import { useLanguage } from '../i18n/LanguageContext';

interface HomeViewProps {
  onNavigate: (tab: NavTab) => void;
  onTriggerSos: () => void;
  onVoiceSosRecognized: (draft: Omit<VoiceSosDraft, 'ticketId'>) => string;
  openIncidentCount: number;
  activeVolunteersCount: number;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onTriggerSos,
  onVoiceSosRecognized,
  openIncidentCount,
  activeVolunteersCount,
}) => {
  const { t } = useLanguage();
  const [selectedZoneId, setSelectedZoneId] = useState<string>('velachery');
  const activeZone = CHENNAI_ZONES.find((z) => z.id === selectedZoneId) ?? CHENNAI_ZONES[0];

  const totalTeams = CHENNAI_ZONES.reduce((sum, z) => sum + z.activeTeams, 0);
  const totalShelters = CHENNAI_ZONES.reduce((sum, z) => sum + z.sheltersOpen, 0);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Top Big Red Pulsing VOICE SOS Button */}
      <VoiceSosSection
        onVoiceSosRecognized={onVoiceSosRecognized}
        onOpenNeedHelp={() => onNavigate('need-help')}
        onOpenControlRoom={() => onNavigate('control-room')}
      />

      {/* Very Top: Full 16:9 Live Flood Rescue Animation Video (Always Visible) */}
      <LiveFloodAnimation />

      {/* LIVE RIVER & CLIMATE ALERTS */}
      <RiverClimateAlertsSection />

      {/* AI Flood Prediction - Next 24 Hours */}
      <FloodPredictionSection />

      {/* Hero Header + Primary Command Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Left: Chennai Flood Rescue Heading & Current Disaster Status Card */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#0F1B3D] via-[#0B1430] to-[#13183A] border border-indigo-400/20 p-5 sm:p-7 shadow-xl shadow-black/30">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-medium text-sky-300">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  {t(
                    'Red Alert · Northeast Monsoon Emergency',
                    'சிவப்பு எச்சரிக்கை · வடகிழக்கு பருவமழை பேரிடர்'
                  )}
                </span>
              </div>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {t('Chennai Basin · Updated 2 min ago', 'சென்னை படுகை · 2 நிமிடம் முன்')}
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white text-balance leading-[1.12]">
                {t('Chennai Flood Rescue', 'சென்னை வெள்ள மீட்பு')}
              </h1>
              <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                {t(
                  'AI-coordinated disaster assessment, real-time waterlogging telemetry, and rapid boat dispatch across Greater Chennai wards.',
                  'பெருநகர சென்னை வார்டுகளில் AI பேரிடர் மதிப்பீடு, நேரடி வெள்ள கண்காணிப்பு மற்றும் விரைவு படகு மீட்பு.'
                )}
              </p>
            </div>
          </div>

          {/* Current Disaster Status Summary */}
          <div className="mt-6 pt-5 border-t border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-semibold text-white">
                {t('Current Disaster Status', 'தற்போதைய பேரிடர் நிலை')}
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('control-room')}
                className="text-xs font-medium text-sky-300 hover:text-sky-200 flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
              >
                {t('Live Basin Telemetry', 'நேரடி படுகை தகவல்')}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Interactive Zone Selector Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {CHENNAI_ZONES.slice(0, 5).map((zone) => {
                const selected = zone.id === selectedZoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedZoneId(zone.id)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] text-white shadow-sm'
                        : 'bg-[#070D1F] text-slate-300 hover:text-white border border-white/10'
                    }`}
                  >
                    {zone.name.split(' & ')[0]}
                  </button>
                );
              })}
            </div>

            {/* Selected Zone Status Detail */}
            <div className="rounded-2xl bg-[#070D1F]/80 border border-white/10 p-4 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="font-display font-semibold text-white text-sm sm:text-base">
                    {activeZone.name}
                  </span>
                </div>
                <span
                  className={`text-xs font-semibold ${
                    activeZone.severity === 'Critical'
                      ? 'text-red-400'
                      : activeZone.severity === 'High'
                      ? 'text-amber-300'
                      : 'text-sky-300'
                  }`}
                >
                  {activeZone.severity} · {activeZone.waterDepthCm} cm
                </span>
              </div>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeZone.aiSummary}
              </p>

              <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/10">
                <div>
                  <p className="text-[11px] text-slate-400">{t('Rescue Teams', 'மீட்பு குழுக்கள்')}</p>
                  <p className="font-mono text-base sm:text-lg font-semibold text-white tabular-nums">
                    {totalTeams} {t('active', 'செயலில்')}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">{t('Relief Camps', 'நிவாரண முகாம்கள்')}</p>
                  <p className="font-mono text-base sm:text-lg font-semibold text-white tabular-nums">
                    {totalShelters} {t('open', 'திறப்பு')}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">{t('Open Tickets', 'திறந்த புகார்கள்')}</p>
                  <p className="font-mono text-base sm:text-lg font-semibold text-amber-300 tabular-nums">
                    {openIncidentCount} {t('priority', 'அவசரம்')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Large Red SOS Emergency Button Card */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl bg-gradient-to-b from-[#1A0D1D] via-[#130D24] to-[#0B1228] border border-red-500/30 p-5 sm:p-7 shadow-xl shadow-black/30">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-red-400">
              {t('Immediate Life-Safety Dispatch', 'உடனடி உயிர் பாதுகாப்பு உதவி')}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white text-balance">
              {t('Stranded or in Immediate Danger?', 'வெள்ளத்தில் சிக்கியுள்ளீர்களா?')}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              {t(
                'Trigger an encrypted SOS distress beacon with your GPS coordinates to alert the nearest NDRF boat unit and Chennai Flood Control Room.',
                'அருகிலுள்ள NDRF படகு குழு மற்றும் கட்டுப்பாட்டு அறைக்கு உங்கள் GPS இருப்பிடத்தை உடனே அனுப்பவும்.'
              )}
            </p>
          </div>

          <div className="my-6">
            <button
              type="button"
              onClick={onTriggerSos}
              className="group w-full min-h-[112px] sm:min-h-[128px] rounded-2xl bg-gradient-to-br from-[#EF4444] via-[#DC2626] to-[#B91C1C] hover:from-[#F87171] hover:via-[#EF4444] hover:to-[#DC2626] border border-red-300/30 shadow-2xl shadow-red-950/70 p-5 flex items-center justify-between gap-4 text-left transition-all duration-150 active:scale-[0.985] cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-400/50"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-8 h-8 sm:w-9 sm:h-9 text-white" />
                </div>
                <div>
                  <span className="block font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                    {t('SOS EMERGENCY', 'SOS அவசர உதவி')}
                  </span>
                  <span className="block text-xs sm:text-sm font-medium text-red-100 mt-0.5">
                    {t('Tap to send GPS distress signal now', 'GPS அவசர சிக்னலை அனுப்ப அழுத்தவும்')}
                  </span>
                </div>
              </div>
              <ChevronRight className="w-6 h-6 text-white/90 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
            </button>
          </div>

          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <span>
              {t('Helplines:', 'உதவி எண்கள்:')}{' '}
              <strong className="font-mono text-white">1070</strong> ·{' '}
              <strong className="font-mono text-white">112</strong> ·{' '}
              <strong className="font-mono text-white">1913</strong>
            </span>
            <span className="text-slate-400">{t('Avg. response 9 min', 'சராசரி நேரம் 9 நிமிடம்')}</span>
          </div>
        </div>
      </section>

      {/* Three Main Action Cards */}
      <section aria-labelledby="actions-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="actions-heading" className="font-display text-lg sm:text-xl font-bold text-white">
            {t('Rapid Response Actions', 'விரைவு மீட்பு சேவைகள்')}
          </h2>
          <span className="text-xs text-slate-400">
            {t('Select a workflow', 'சேவையைத் தேர்ந்தெடுக்கவும்')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {/* Card 1: Need Help */}
          <button
            type="button"
            onClick={() => onNavigate('need-help')}
            className="group text-left rounded-2xl bg-[#0E1734] hover:bg-[#121E44] border border-indigo-400/20 hover:border-sky-400/45 p-5 sm:p-6 transition-all duration-150 flex flex-col justify-between min-h-[184px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#6D28D9] to-[#3B82F6] flex items-center justify-center text-white shadow-md shadow-indigo-950/50">
                <LifeBuoy className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  {t('Need Help', 'உதவி வேண்டும்')}
                </h3>
                <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                  {t(
                    'Request boat evacuation, medical transfer, drinking water, or AI flood-depth triage for your street.',
                    'படகு மீட்பு, மருத்துவ உதவி, குடிநீர் அல்லது அவசர வெளியேற்றம் கோரவும்.'
                  )}
                </p>
              </div>
            </div>
            <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-sky-300 group-hover:text-sky-200">
              <span>{t('Submit Rescue Request', 'மீட்பு கோரிக்கை அனுப்பு')}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
            </div>
          </button>

          {/* Card 2: Give Help */}
          <button
            type="button"
            onClick={() => onNavigate('give-help')}
            className="group text-left rounded-2xl bg-[#0E1734] hover:bg-[#121E44] border border-indigo-400/20 hover:border-violet-400/45 p-5 sm:p-6 transition-all duration-150 flex flex-col justify-between min-h-[184px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#2563EB] flex items-center justify-center text-white shadow-md shadow-purple-950/50">
                <HandHeart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  {t('Give Help', 'உதவி செய்')}
                </h3>
                <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                  {t(
                    'Deploy 4x4 vehicles, pledge clean water and medical kits, or join verified Chennai relief teams.',
                    'தண்ணீர், மருத்துவப் பொருட்கள் வழங்கவும் அல்லது தன்னார்வலராக இணையவும்.'
                  )}
                </p>
              </div>
            </div>
            <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-violet-300 group-hover:text-violet-200">
              <span>
                {activeVolunteersCount} {t('Active Volunteers · Join', 'தன்னார்வலர்கள் · இணைய')}
              </span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
            </div>
          </button>

          {/* Card 3: View Control Room */}
          <button
            type="button"
            onClick={() => onNavigate('control-room')}
            className="group text-left rounded-2xl bg-gradient-to-br from-[#131F47] to-[#0D1633] hover:from-[#172656] hover:to-[#111C40] border border-sky-400/25 hover:border-sky-300/50 p-5 sm:p-6 transition-all duration-150 flex flex-col justify-between min-h-[184px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#00A3FF] flex items-center justify-center text-white shadow-md shadow-blue-950/50">
                <Radio className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  {t('View Control Room', 'கட்டுப்பாட்டு அறை')}
                </h3>
                <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                  {t(
                    'Inspect live Chennai flood basin map, AI severity triage, active incidents, and boat unit dispatch.',
                    'சென்னை வெள்ள வரைபடம், AI முகவர்கள் மற்றும் படகு மீட்பு நிலையைப் பார்க்கவும்.'
                  )}
                </p>
              </div>
            </div>
            <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs font-semibold text-sky-300 group-hover:text-sky-200">
              <span>
                {t('Open Command View', 'கட்டுப்பாட்டு மையம்')} · {openIncidentCount} {t('Open', 'திறப்பு')}
              </span>
              <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1" />
            </div>
          </button>
        </div>
      </section>

      {/* Weather and Flood Status Cards */}
      <section aria-labelledby="weather-flood-heading" className="space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="weather-flood-heading" className="font-display text-lg sm:text-xl font-bold text-white">
            {t('Weather & Flood Status', 'வானிலை மற்றும் வெள்ள நிலை')}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('weather')}
            className="text-xs font-medium text-sky-300 hover:text-sky-200 flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
          >
            {t('Full Forecast & Shelters', 'முழு வானிலை & முகாம்கள்')}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {/* Weather Status Card */}
          <button
            type="button"
            onClick={() => onNavigate('weather')}
            className="text-left rounded-2xl bg-[#0D1631] hover:bg-[#111C3D] border border-white/10 hover:border-sky-400/35 p-5 sm:p-6 transition-colors space-y-5 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center text-sky-300 shrink-0">
                  <CloudRain className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-white text-base">
                    {t('Chennai Weather Radar', 'சென்னை வானிலை ரேடார்')}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {t('Bay of Bengal Depression · Heavy Rain Band', 'வங்கக்கடல் காற்றழுத்த தாழ்வு · கனமழை')}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono text-2xl font-bold text-white tabular-nums">
                  44 <span className="text-xs font-normal text-slate-400">mm/hr</span>
                </p>
                <p className="text-[11px] text-amber-300 font-medium">
                  {t('Peak intensity', 'அதிகபட்ச மழை')}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-end gap-2 h-16 pt-2">
                {HOURLY_RAINFALL.map((slot) => {
                  const heightPct = Math.round((slot.mm / 52) * 100);
                  return (
                    <div key={slot.hour} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                      <div
                        className="w-full rounded-t-md bg-gradient-to-t from-[#5B3DF5] to-[#00A3FF]"
                        style={{ height: `${heightPct}%` }}
                        title={`${slot.hour}: ${slot.mm} mm/hr`}
                      />
                      <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                        {slot.hour.slice(0, 2)}h
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/10 text-xs">
              <div className="flex items-center gap-1.5 text-slate-300">
                <Wind className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                <span className="font-mono tabular-nums">58 km/h NE</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-300">
                <Droplets className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                <span className="font-mono tabular-nums">94% RH</span>
              </div>
              <div className="text-right font-mono text-sky-300 tabular-nums">
                {t('Tide', 'அலை')} 2.1m
              </div>
            </div>
          </button>

          {/* Flood & Reservoir Status Card */}
          <button
            type="button"
            onClick={() => onNavigate('weather')}
            className="text-left rounded-2xl bg-[#0D1631] hover:bg-[#111C3D] border border-white/10 hover:border-violet-400/35 p-5 sm:p-6 transition-colors space-y-4 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-400/25 flex items-center justify-center text-violet-300 shrink-0">
                  <Waves className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-white text-base">
                    {t('Flood & Reservoir Status', 'வெள்ளம் & நீர்த்தேக்க நிலை')}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {t('Adyar & Cooum Drainage · Surplus Discharge', 'அடையாறு & கூவம் உபரி நீர் திறப்பு')}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono text-2xl font-bold text-amber-300 tabular-nums">
                  91%
                </p>
                <p className="text-[11px] text-slate-400">{t('Chembarambakkam', 'செம்பரம்பாக்கம்')}</p>
              </div>
            </div>

            <div className="space-y-3">
              {RESERVOIRS.slice(0, 3).map((res) => (
                <div key={res.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">{res.name}</span>
                    <span className="font-mono text-slate-300 tabular-nums">
                      {res.capacityPct}% · {res.outflowCusecs.toLocaleString()} cusecs
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#060B1A] overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        res.capacityPct >= 90
                          ? 'bg-gradient-to-r from-amber-500 to-red-500'
                          : 'bg-gradient-to-r from-[#6D28D9] to-[#00A3FF]'
                      }`}
                      style={{ width: `${res.capacityPct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
              <span>{t('Adyar River Gauge: +1.8m above alert mark', 'அடையாறு நீர்மட்டம்: எச்சரிக்கை அளவை விட +1.8m')}</span>
              <span className="text-sky-300 font-medium">{t('View all 4', 'அனைத்தும்')}</span>
            </div>
          </button>
        </div>
      </section>

      {/* Emergency Contacts - One Tap Call Section at Home Page Bottom */}
      <EmergencyContactsSection />
    </div>
  );
};
