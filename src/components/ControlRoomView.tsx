import React, { useState } from 'react';
import {
  ArrowLeft,
  Radio,
  MapPin,
  CheckCircle2,
  Send,
  Users,
  Waves,
  Cpu,
  Satellite,
  Eye,
  ShieldAlert,
  Compass,
  Layers,
  Route,
  MoveHorizontal,
} from 'lucide-react';
import { AI_AGENTS, CHENNAI_ZONES, IncidentTicket } from '../data/chennaiFloodData';
import { useLanguage } from '../i18n/LanguageContext';
import { LiveRescueTrackingSection, RescueChatMessage } from './LiveRescueTrackingSection';
import { UploadedMediaItem } from './PhotoUploadWidget';

interface ControlRoomViewProps {
  onBack: () => void;
  incidents: IncidentTicket[];
  onDispatchUnit: (ticketId: string) => void;
  onResolveTicket: (ticketId: string) => void;
  situationPhotos?: UploadedMediaItem[];
  onSituationPhotosChange?: React.Dispatch<React.SetStateAction<UploadedMediaItem[]>>;
  chatMessages?: RescueChatMessage[];
  onChatMessagesChange?: React.Dispatch<React.SetStateAction<RescueChatMessage[]>>;
}

const DEC1_SAT_IMG = '/src/assets/images/isro_chennai_dec1_before_1796104531627.jpg';
const DEC3_SAT_IMG = '/src/assets/images/isro_chennai_dec3_after_1796104531243.jpg';

const AGENT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'agent-vision': Eye,
  'agent-damage': Layers,
  'agent-geo': Compass,
  'agent-priority': ShieldAlert,
  'agent-planner': Route,
};

export const ControlRoomView: React.FC<ControlRoomViewProps> = ({
  onBack,
  incidents,
  onDispatchUnit,
  onResolveTicket,
  situationPhotos,
  onSituationPhotosChange,
  chatMessages,
  onChatMessagesChange,
}) => {
  const { t } = useLanguage();
  const [selectedZoneId, setSelectedZoneId] = useState<string>('velachery');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Open' | 'Dispatched' | 'Resolved'>('All');
  const [sliderPct, setSliderPct] = useState<number>(52);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('agent-geo');
  const [imgError, setImgError] = useState<{ before: boolean; after: boolean }>({
    before: false,
    after: false,
  });

  const selectedZone = CHENNAI_ZONES.find((z) => z.id === selectedZoneId) ?? CHENNAI_ZONES[0];

  const filteredIncidents = incidents.filter((item) =>
    statusFilter === 'All' ? true : item.status === statusFilter
  );

  const openCount = incidents.filter((i) => i.status === 'Open').length;
  const dispatchedCount = incidents.filter((i) => i.status === 'Dispatched').length;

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
              {t('Chennai Control Room', 'சென்னை கட்டுப்பாட்டு அறை')}
            </h1>
            <p className="text-sm text-slate-300">
              {t('AI flood sector assessment', 'AI வெள்ளப் பகுதி மதிப்பீடு')} · {openCount} {t('open', 'திறப்பு')} · {dispatchedCount} {t('teams en route', 'குழுக்கள் வழியில்')}
            </p>
          </div>
        </div>
      </div>

      {/* Section: LIVE RESCUE TRACKING - For People in Danger Zone */}
      <LiveRescueTrackingSection
        situationPhotos={situationPhotos}
        onSituationPhotosChange={onSituationPhotosChange}
        chatMessages={chatMessages}
        onChatMessagesChange={onChatMessagesChange}
      />

      {/* Section: 5 AI Agents */}
      <section aria-labelledby="ai-agents-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="ai-agents-heading" className="font-display text-lg sm:text-xl font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-sky-400" />
            {t('AI Rescue Agents', 'AI மீட்பு முகவர்கள்')}
          </h2>
          <span className="text-xs text-slate-400">
            {t('5 autonomous agents running continuous assessment', '5 AI முகவர்கள் தொடர் கண்காணிப்பில்')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {AI_AGENTS.map((agent) => {
            const Icon = AGENT_ICONS[agent.id] ?? Cpu;
            const isSelected = selectedAgentId === agent.id;
            const dotColor =
              agent.status === 'Analyzing'
                ? 'bg-violet-400'
                : agent.status === 'Routing'
                ? 'bg-amber-400'
                : 'bg-emerald-400';

            return (
              <button
                key={agent.id}
                type="button"
                onClick={() => setSelectedAgentId(agent.id)}
                className={`text-left rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                  isSelected
                    ? 'bg-gradient-to-br from-[#16224C] to-[#0F1838] border-sky-400/50 shadow-lg shadow-blue-950/40'
                    : 'bg-[#0E1734] hover:bg-[#121D42] border-white/10'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#6D28D9]/40 to-[#00A3FF]/40 border border-sky-400/25 flex items-center justify-center text-sky-300">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${dotColor} opacity-80`} />
                        <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${dotColor}`} />
                      </span>
                      <span className="text-[11px] font-medium text-slate-300">{agent.status}</span>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-display font-bold text-white text-base">
                      {agent.name}
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                      {agent.role}
                    </p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-white/10">
                  <span className="text-[10px] text-slate-400 block">{agent.metricLabel}</span>
                  <span className="font-mono text-xs font-bold text-sky-300 tabular-nums mt-0.5 block">
                    {agent.metricValue}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Agent Insight Bar */}
        {(() => {
          const active = AI_AGENTS.find((a) => a.id === selectedAgentId) ?? AI_AGENTS[0];
          return (
            <div className="rounded-2xl bg-[#0B132B] border border-indigo-400/20 px-4 py-3 text-xs sm:text-sm text-slate-300 flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong className="text-white">{active.name}:</strong> {active.detail}
              </span>
              <span className="font-mono text-xs text-sky-300">{active.metricValue}</span>
            </div>
          );
        })()}
      </section>

      {/* Section: Powered by ISRO - Cartosat-3, EOS-04 SAR Before/After Slider */}
      <section aria-labelledby="isro-sar-heading" className="rounded-3xl bg-[#0D1631] border border-indigo-400/25 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#5B3DF5] to-[#00A3FF] flex items-center justify-center text-white shrink-0">
              <Satellite className="w-5 h-5" />
            </div>
            <div>
              <h2 id="isro-sar-heading" className="font-display text-lg sm:text-xl font-bold text-white">
                Powered by ISRO - Cartosat-3, EOS-04 SAR
              </h2>
              <p className="text-xs text-slate-300">
                Multi-temporal flood inundation delta comparison · Dec 1 (Pre-Cyclone) vs Dec 3 (Peak Surge)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-sky-300 tabular-nums">
            <span>Split: {sliderPct}%</span>
          </div>
        </div>

        {/* Interactive Before / After Satellite Comparison Viewport */}
        <div className="relative w-full aspect-[16/9] max-h-[420px] rounded-2xl overflow-hidden border border-white/15 bg-[#060B1A] select-none">
          {/* AFTER Image (Dec 3 Flooded) - Full Background */}
          {!imgError.after ? (
            <img
              src={DEC3_SAT_IMG}
              alt="ISRO EOS-04 SAR Chennai flood inundation on Dec 3"
              referrerPolicy="no-referrer"
              onError={() => setImgError((prev) => ({ ...prev, after: true }))}
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-[#07193B] via-[#0B2A59] to-[#111C42] flex items-center justify-center text-xs text-sky-300">
              Dec 3 · EOS-04 SAR Flood Mask
            </div>
          )}

          {/* BEFORE Image (Dec 1 Dry) - Clipped by sliderPct */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
          >
            {!imgError.before ? (
              <img
                src={DEC1_SAT_IMG}
                alt="ISRO Cartosat-3 Chennai baseline on Dec 1"
                referrerPolicy="no-referrer"
                onError={() => setImgError((prev) => ({ ...prev, before: true }))}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#132238] via-[#1B2D45] to-[#0D192B] flex items-center justify-center text-xs text-slate-300">
                Dec 1 · Cartosat-3 Baseline
              </div>
            )}
          </div>

          {/* Corner Date Labels */}
          <div className="pointer-events-none absolute top-3 left-3 z-20 rounded-lg bg-black/75 backdrop-blur-sm border border-white/15 px-3 py-1.5 text-xs font-semibold text-white">
            Dec 1 · Before (Cartosat-3)
          </div>
          <div className="pointer-events-none absolute top-3 right-3 z-20 rounded-lg bg-[#0A1432]/85 backdrop-blur-sm border border-sky-400/40 px-3 py-1.5 text-xs font-semibold text-sky-300">
            Dec 3 · Flooded (EOS-04 SAR)
          </div>

          {/* Vertical Split Handle */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 bg-white shadow-[0_0_12px_rgba(56,189,248,0.9)]"
            style={{ left: `${sliderPct}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] border-2 border-white shadow-xl flex items-center justify-center text-white">
              <MoveHorizontal className="w-4 h-4" />
            </div>
          </div>

          {/* Accessible Range Slider Overlay */}
          <input
            type="range"
            min={5}
            max={95}
            value={sliderPct}
            onChange={(e) => setSliderPct(Number(e.target.value))}
            aria-label="Compare ISRO satellite imagery between Dec 1 and Dec 3"
            className="absolute inset-0 z-30 w-full h-full opacity-0 cursor-ew-resize"
          />
        </div>

        {/* Slider Controls + Flood Footprint Readout */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSliderPct(85)}
              className="min-h-[34px] px-3 rounded-lg bg-[#070D1F] hover:bg-white/10 border border-white/10 text-slate-200 cursor-pointer"
            >
              Show Dec 1
            </button>
            <button
              type="button"
              onClick={() => setSliderPct(50)}
              className="min-h-[34px] px-3 rounded-lg bg-[#070D1F] hover:bg-white/10 border border-white/10 text-slate-200 cursor-pointer"
            >
              50 / 50 Split
            </button>
            <button
              type="button"
              onClick={() => setSliderPct(15)}
              className="min-h-[34px] px-3 rounded-lg bg-[#070D1F] hover:bg-white/10 border border-white/10 text-sky-300 cursor-pointer"
            >
              Show Dec 3
            </button>
          </div>
          <span className="font-mono text-slate-400 tabular-nums">
            Detected Inundation Delta: +42.6 sq km across Velachery &amp; Adyar basins
          </span>
        </div>
      </section>

      {/* Main Grid: Sector Map + Live Incident Dispatch Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Chennai Flood Basin Map + Sector Details */}
        <div className="lg:col-span-6 rounded-3xl bg-[#0D1631] border border-indigo-400/20 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-sky-400" />
              Interactive Sector Flood Map
            </h2>
            <span className="text-xs text-slate-400">Tap any sector node</span>
          </div>

          <div className="relative rounded-2xl bg-[#060B1A] border border-white/10 overflow-hidden aspect-[4/3]">
            <svg viewBox="0 0 100 100" className="w-full h-full" role="img" aria-label="Chennai flood sector map">
              <defs>
                <linearGradient id="coast-water" x1="75" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#0C244E" stopOpacity="0.85" />
                  <stop offset="100%" stopColor="#071530" stopOpacity="0.95" />
                </linearGradient>
                <radialGradient id="radar-sweep" cx="50%" cy="60%" r="50%">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0" />
                </radialGradient>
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
                fill="url(#coast-water)"
              />
              <path
                d="M78 0 C76 22, 74 44, 71 65 C69 80, 68 92, 67 100"
                fill="none"
                stroke="#38BDF8"
                strokeOpacity="0.35"
                strokeWidth="0.6"
              />

              <path
                d="M12 42 C32 45, 52 46, 73 44"
                fill="none"
                stroke="#60A5FA"
                strokeOpacity="0.45"
                strokeWidth="0.9"
              />
              <path
                d="M14 84 C32 76, 48 67, 71 63"
                fill="none"
                stroke="#818CF8"
                strokeOpacity="0.55"
                strokeWidth="1.1"
              />

              <circle cx="50" cy="60" r="38" fill="url(#radar-sweep)" />

              <text x="84" y="52" fill="#64748B" fontSize="3.2" fontFamily="Plus Jakarta Sans" textAnchor="middle">
                Bay of
              </text>
              <text x="84" y="56" fill="#64748B" fontSize="3.2" fontFamily="Plus Jakarta Sans" textAnchor="middle">
                Bengal
              </text>

              {CHENNAI_ZONES.map((zone) => {
                const isSelected = zone.id === selectedZoneId;
                const color =
                  zone.severity === 'Critical'
                    ? '#EF4444'
                    : zone.severity === 'High'
                    ? '#F59E0B'
                    : '#38BDF8';
                return (
                  <g
                    key={zone.id}
                    onClick={() => setSelectedZoneId(zone.id)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        cx={zone.coordinates.x}
                        cy={zone.coordinates.y}
                        r="7"
                        fill={color}
                        fillOpacity="0.2"
                        stroke={color}
                        strokeWidth="0.6"
                      />
                    )}
                    <circle
                      cx={zone.coordinates.x}
                      cy={zone.coordinates.y}
                      r={isSelected ? 3.2 : 2.5}
                      fill={color}
                      stroke="#060B1A"
                      strokeWidth="0.8"
                    />
                    <text
                      x={zone.coordinates.x}
                      y={zone.coordinates.y - 4.6}
                      fill={isSelected ? '#FFFFFF' : '#CBD5E1'}
                      fontSize="3.1"
                      fontWeight={isSelected ? '700' : '500'}
                      fontFamily="Plus Jakarta Sans"
                      textAnchor="middle"
                    >
                      {zone.name.split(' & ')[0]}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="rounded-2xl bg-[#070D1F] border border-white/10 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-sky-400" />
                <h3 className="font-display font-bold text-white text-base">
                  {selectedZone.name}
                </h3>
              </div>
              <span
                className={`text-xs font-semibold ${
                  selectedZone.severity === 'Critical'
                    ? 'text-red-400'
                    : selectedZone.severity === 'High'
                    ? 'text-amber-300'
                    : 'text-sky-300'
                }`}
              >
                {selectedZone.severity} Risk
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {selectedZone.aiSummary}
            </p>

            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/10 text-xs">
              <div>
                <span className="text-slate-400 flex items-center gap-1">
                  <Waves className="w-3.5 h-3.5 text-sky-400" />
                  Depth
                </span>
                <span className="font-mono text-sm font-bold text-white tabular-nums">
                  {selectedZone.waterDepthCm} cm
                </span>
              </div>
              <div>
                <span className="text-slate-400 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-violet-400" />
                  Stranded Est.
                </span>
                <span className="font-mono text-sm font-bold text-amber-300 tabular-nums">
                  {selectedZone.strandedEstimate}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Rescue Boats</span>
                <span className="font-mono text-sm font-bold text-white tabular-nums">
                  {selectedZone.activeTeams} units
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Live Dispatch Queue */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-white">
              Live Incident Dispatch Queue
            </h2>
            <div className="flex items-center gap-1 bg-[#0D1631] p-1 rounded-xl border border-white/10">
              {(['All', 'Open', 'Dispatched', 'Resolved'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    statusFilter === status
                      ? 'bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filteredIncidents.length === 0 ? (
              <div className="rounded-2xl bg-[#0D1631] border border-white/10 p-8 text-center text-sm text-slate-400">
                No incidents matching the {statusFilter} filter.
              </div>
            ) : (
              filteredIncidents.map((ticket) => (
                <div
                  key={ticket.id}
                  className="rounded-2xl bg-[#0E1734] border border-white/10 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="font-mono font-semibold text-sky-300">{ticket.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ticket.reportedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ticket.category}</span>
                      </div>
                      <h3 className="font-display font-bold text-white text-base mt-1">
                        {ticket.zoneName}
                      </h3>
                    </div>

                    <span
                      className={`text-xs font-semibold ${
                        ticket.status === 'Resolved'
                          ? 'text-emerald-400'
                          : ticket.status === 'Dispatched'
                          ? 'text-sky-300'
                          : 'text-red-400'
                      }`}
                    >
                      {ticket.status} · {ticket.priority}
                    </span>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed">{ticket.notes}</p>

                  {ticket.photos && ticket.photos.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {ticket.photos.map((photoSrc, idx) => (
                        <div
                          key={`${ticket.id}-photo-${idx}`}
                          className="rounded-xl overflow-hidden border border-sky-400/30 bg-[#070D1F] aspect-video"
                        >
                          <img
                            src={photoSrc}
                            alt={`Flood report photo ${idx + 1} for ${ticket.zoneName}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10 text-xs">
                    <div className="text-slate-400 font-mono tabular-nums">
                      {ticket.peopleCount} people · {ticket.waterDepth}
                      {ticket.assignedUnit ? ` · ${ticket.assignedUnit}` : ''}
                    </div>

                    <div className="flex items-center gap-2">
                      {ticket.status === 'Open' && (
                        <button
                          type="button"
                          onClick={() => onDispatchUnit(ticket.id)}
                          className="min-h-[38px] px-3.5 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] text-white font-semibold flex items-center gap-1.5 cursor-pointer hover:opacity-95 whitespace-nowrap"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Dispatch Unit
                        </button>
                      )}
                      {ticket.status !== 'Resolved' && (
                        <button
                          type="button"
                          onClick={() => onResolveTicket(ticket.id)}
                          className="min-h-[38px] px-3.5 rounded-xl bg-white/10 hover:bg-emerald-500/20 hover:text-emerald-300 text-slate-200 font-medium flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mark Resolved
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
