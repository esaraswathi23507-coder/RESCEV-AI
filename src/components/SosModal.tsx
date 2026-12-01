import React, { useState } from 'react';
import { X, AlertOctagon, MapPin, Users, PhoneCall, CheckCircle2, ShieldAlert } from 'lucide-react';
import { CHENNAI_ZONES, IncidentTicket } from '../data/chennaiFloodData';

interface SosModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDispatchSos: (ticket: IncidentTicket) => void;
  onOpenControlRoom: () => void;
}

export const SosModal: React.FC<SosModalProps> = ({
  isOpen,
  onClose,
  onDispatchSos,
  onOpenControlRoom,
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState<string>('velachery');
  const [distressType, setDistressType] = useState<'Stranded' | 'Medical' | 'Evacuation'>('Stranded');
  const [peopleCount, setPeopleCount] = useState<number>(2);
  const [note, setNote] = useState<string>('');
  const [dispatchedTicket, setDispatchedTicket] = useState<IncidentTicket | null>(null);

  if (!isOpen) return null;

  const selectedZone = CHENNAI_ZONES.find((z) => z.id === selectedZoneId) ?? CHENNAI_ZONES[0];

  const handleConfirmSos = (e: React.FormEvent) => {
    e.preventDefault();
    const ticket: IncidentTicket = {
      id: `SOS-${Math.floor(1000 + Math.random() * 9000)}`,
      zoneId: selectedZone.id,
      zoneName: selectedZone.name,
      category: 'SOS Distress',
      peopleCount,
      waterDepth: `Critical (${selectedZone.waterDepthCm} cm est.)`,
      priority: 'Urgent',
      status: 'Dispatched',
      reportedAt: 'Just now',
      notes: note.trim() || `Emergency SOS beacon triggered (${distressType}) in ${selectedZone.name}.`,
      assignedUnit: 'NDRF Rapid-01',
    };
    onDispatchSos(ticket);
    setDispatchedTicket(ticket);
  };

  const handleResetAndClose = () => {
    setDispatchedTicket(null);
    setNote('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#030612]/80 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-dialog-title"
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#0B132B] border border-red-500/30 shadow-2xl shadow-red-950/40 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="sm:hidden w-10 h-1.5 bg-slate-700 rounded-full mx-auto mt-3" />

        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <div>
              <h2 id="sos-dialog-title" className="font-display text-lg font-bold text-white">
                Emergency SOS Beacon
              </h2>
              <p className="text-xs text-slate-400">
                Chennai State Disaster Response · Priority Dispatch
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Close SOS panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          {!dispatchedTicket ? (
            <form onSubmit={handleConfirmSos} className="space-y-4">
              <div className="rounded-2xl bg-[#111C3D] border border-white/10 p-3.5 flex items-start gap-3">
                <MapPin className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-300 space-y-1">
                  <p className="font-medium text-white">GPS Lock Ready · Chennai Basin</p>
                  <p className="font-mono text-slate-400 tabular-nums">
                    13.0827° N, 80.2707° E · Accuracy ±14m
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="sos-zone" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Current Zone / Locality
                </label>
                <select
                  id="sos-zone"
                  value={selectedZoneId}
                  onChange={(e) => setSelectedZoneId(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#070D1F] border border-white/15 text-sm text-white focus:outline-none focus:ring-2 focus:ring-red-500/60"
                >
                  {CHENNAI_ZONES.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name} ({zone.severity})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-300 mb-1.5">
                  Immediate Situation
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(['Stranded', 'Medical', 'Evacuation'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setDistressType(type)}
                      className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        distressType === type
                          ? 'bg-red-600 border-red-500 text-white'
                          : 'bg-[#070D1F] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="sos-people" className="block text-xs font-medium text-slate-300 mb-1.5">
                  People Needing Rescue
                </label>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 px-3.5 h-11 rounded-xl bg-[#070D1F] border border-white/15 flex-1">
                    <Users className="w-4 h-4 text-slate-400" />
                    <input
                      id="sos-people"
                      type="number"
                      min={1}
                      max={50}
                      value={peopleCount}
                      onChange={(e) => setPeopleCount(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full bg-transparent text-sm text-white font-mono tabular-nums focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-1.5">
                    {[1, 3, 5, 10].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setPeopleCount(preset)}
                        className={`min-w-[44px] h-11 rounded-xl text-xs font-mono tabular-nums border cursor-pointer transition-colors ${
                          peopleCount === preset
                            ? 'bg-white/15 border-white/30 text-white'
                            : 'bg-[#070D1F] border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="sos-note" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Landmark / Floor / Medical Note (Optional)
                </label>
                <textarea
                  id="sos-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g., 2nd floor terrace near Vijayanagar bus stand, elderly parent needs oxygen"
                  className="w-full p-3 rounded-xl bg-[#070D1F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/60"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-display font-bold text-base shadow-lg shadow-red-900/40 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldAlert className="w-5 h-5" />
                Broadcast Emergency SOS Now
              </button>

              <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <PhoneCall className="w-3.5 h-3.5 text-slate-300" />
                  Helplines: <strong className="text-white font-mono">1070</strong> · <strong className="text-white font-mono">112</strong> · <strong className="text-white font-mono">1913</strong>
                </span>
                <span>24/7 Toll-Free</span>
              </div>
            </form>
          ) : (
            <div className="space-y-4 py-2">
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/30 p-4 flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-display font-bold text-white text-base">
                    SOS Signal Transmitted · {dispatchedTicket.id}
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {dispatchedTicket.assignedUnit} has been assigned for {dispatchedTicket.peopleCount} {dispatchedTicket.peopleCount === 1 ? 'person' : 'people'} in {dispatchedTicket.zoneName}.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#111C3D] border border-white/10 p-4 space-y-2 text-xs text-slate-300">
                <p className="font-semibold text-white text-sm">Safety Checklist While Waiting</p>
                <p>1. Move to the highest accessible floor or dry terrace away from electrical mains.</p>
                <p>2. Keep phone screen brightness low to conserve battery until rescue contact.</p>
                <p>3. Use a bright cloth or flashlight if boats approach during low visibility.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    handleResetAndClose();
                    onOpenControlRoom();
                  }}
                  className="min-h-[46px] px-4 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] text-white font-semibold text-sm cursor-pointer hover:opacity-95 transition-opacity"
                >
                  Track in Control Room
                </button>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="min-h-[46px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-sm cursor-pointer transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
