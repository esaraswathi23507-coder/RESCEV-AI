import React, { useState } from 'react';
import {
  LifeBuoy,
  MapPin,
  Users,
  CheckCircle2,
  ArrowLeft,
  ShieldAlert,
  Building2,
} from 'lucide-react';
import {
  CHENNAI_ZONES,
  IncidentTicket,
  RELIEF_SHELTERS,
} from '../data/chennaiFloodData';
import { useLanguage } from '../i18n/LanguageContext';
import { PhotoUploadWidget, UploadedMediaItem } from './PhotoUploadWidget';
import { VoiceSosDraft } from './VoiceSosSection';

interface NeedHelpViewProps {
  onBack: () => void;
  onSubmitTicket: (ticket: IncidentTicket) => void;
  onTriggerSos: () => void;
  onOpenControlRoom: () => void;
  voiceDraft?: VoiceSosDraft | null;
}

export const NeedHelpView: React.FC<NeedHelpViewProps> = ({
  onBack,
  onSubmitTicket,
  onTriggerSos,
  onOpenControlRoom,
  voiceDraft,
}) => {
  const { t } = useLanguage();
  const [category, setCategory] = useState<'Stranded' | 'Medical' | 'Supplies' | 'Evacuation'>(
    voiceDraft?.category ?? 'Stranded'
  );
  const [zoneId, setZoneId] = useState<string>(voiceDraft?.zoneId ?? 'velachery');
  const [waterLevel, setWaterLevel] = useState<'Ankle (25 cm)' | 'Waist (80 cm)' | 'Chest+ (120 cm)'>(
    voiceDraft?.waterLevel ?? 'Waist (80 cm)'
  );
  const [peopleCount, setPeopleCount] = useState<number>(3);
  const [notes, setNotes] = useState<string>(voiceDraft?.notes ?? '');
  const [uploadedMedia, setUploadedMedia] = useState<UploadedMediaItem[]>([]);
  const [submittedTicket, setSubmittedTicket] = useState<IncidentTicket | null>(null);

  React.useEffect(() => {
    if (voiceDraft) {
      setCategory(voiceDraft.category);
      setZoneId(voiceDraft.zoneId);
      setWaterLevel(voiceDraft.waterLevel);
      setNotes(voiceDraft.notes);
      setSubmittedTicket(null);
    }
  }, [voiceDraft]);

  const selectedZone = CHENNAI_ZONES.find((z) => z.id === zoneId) ?? CHENNAI_ZONES[0];
  const recommendedShelter =
    RELIEF_SHELTERS.find((s) => s.zoneName === selectedZone.name) ?? RELIEF_SHELTERS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isUrgent = category === 'Medical' || waterLevel.startsWith('Chest+');
    const newTicket: IncidentTicket = {
      id: `RSC-${Math.floor(4100 + Math.random() * 899)}`,
      zoneId: selectedZone.id,
      zoneName: selectedZone.name,
      category,
      peopleCount,
      waterDepth: waterLevel,
      priority: isUrgent ? 'Urgent' : 'High',
      status: 'Open',
      reportedAt: 'Just now',
      notes:
        notes.trim() ||
        `${category} support requested for ${peopleCount} people in ${selectedZone.name}.`,
      photos: uploadedMedia.filter((m) => !m.isVideo).map((m) => m.dataUrl),
    };
    onSubmitTicket(newTicket);
    setSubmittedTicket(newTicket);
  };

  return (
    <div className="space-y-6">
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
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {t('Need Help · Request Rescue', 'உதவி வேண்டும் · மீட்பு கோரிக்கை')}
            </h1>
            <p className="text-sm text-slate-300">
              {t(
                'AI triage routes your request to the nearest Chennai rescue boat or medical team.',
                'அருகிலுள்ள சென்னை மீட்பு படகு அல்லது மருத்துவக் குழுவிற்கு உங்கள் கோரிக்கை அனுப்பப்படும்.'
              )}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onTriggerSos}
          className="min-h-[44px] px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
        >
          <ShieldAlert className="w-4 h-4" />
          {t('Life-Threatening? Use SOS', 'அவசரமா? SOS அழுத்தவும்')}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Form Card */}
        <div className="lg:col-span-7 rounded-3xl bg-[#0E1734] border border-indigo-400/20 p-5 sm:p-7">
          {voiceDraft && !submittedTicket && (
            <div className="mb-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-3 text-xs text-emerald-200 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-emerald-300">
                  Voice Recognized ✅ - Need Help Form Auto-Filled ({voiceDraft.zoneName})
                </p>
                <p className="text-slate-300 mt-0.5">
                  Ticket <span className="font-mono text-white">{voiceDraft.ticketId}</span> was sent to the Rescue Team. You can add extra details or photos below.
                </p>
              </div>
            </div>
          )}
          {!submittedTicket ? (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <span className="block text-xs font-semibold text-slate-300 mb-2">
                  1. Assistance Category
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {(['Stranded', 'Medical', 'Supplies', 'Evacuation'] as const).map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCategory(item)}
                      className={`min-h-[48px] px-3 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                        category === item
                          ? 'bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] border-sky-400/50 text-white'
                          : 'bg-[#070D1F] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="help-zone" className="block text-xs font-semibold text-slate-300 mb-2">
                    2. Chennai Locality
                  </label>
                  <select
                    id="help-zone"
                    value={zoneId}
                    onChange={(e) => setZoneId(e.target.value)}
                    className="w-full h-12 px-3.5 rounded-xl bg-[#070D1F] border border-white/15 text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
                  >
                    {CHENNAI_ZONES.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="help-people" className="block text-xs font-semibold text-slate-300 mb-2">
                    3. Number of People
                  </label>
                  <div className="flex items-center gap-2 h-12 px-3.5 rounded-xl bg-[#070D1F] border border-white/15">
                    <Users className="w-4 h-4 text-slate-400 shrink-0" />
                    <input
                      id="help-people"
                      type="number"
                      min={1}
                      max={100}
                      value={peopleCount}
                      onChange={(e) => setPeopleCount(Math.max(1, Number(e.target.value) || 1))}
                      className="w-full bg-transparent text-sm text-white font-mono tabular-nums focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-300 mb-2">
                  4. Estimated Street Water Depth
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {(['Ankle (25 cm)', 'Waist (80 cm)', 'Chest+ (120 cm)'] as const).map((depth) => (
                    <button
                      key={depth}
                      type="button"
                      onClick={() => setWaterLevel(depth)}
                      className={`min-h-[48px] px-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                        waterLevel === depth
                          ? 'bg-sky-500/20 border-sky-400 text-sky-200 font-semibold'
                          : 'bg-[#070D1F] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      {depth}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="help-notes" className="block text-xs font-semibold text-slate-300 mb-2">
                  5. Street Address, Landmark &amp; Special Needs
                </label>
                <textarea
                  id="help-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Door number, cross street, elderly/infant/medical condition, phone reachability..."
                  className="w-full p-3.5 rounded-xl bg-[#070D1F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
              </div>

              <PhotoUploadWidget
                title="📸 Upload Flood Photo / Video"
                subtitle="Click Take Photo or Choose from Gallery (up to 3 photos)"
                items={uploadedMedia}
                onAddItems={(newItems) =>
                  setUploadedMedia((prev) => [...prev, ...newItems].slice(0, 3))
                }
                onRemoveItem={(id) =>
                  setUploadedMedia((prev) => prev.filter((m) => m.id !== id))
                }
                maxItems={3}
                allowVideo={true}
                successMessage="Photo Added ✅ - Rescue team will see your location condition"
              />

              <button
                type="submit"
                className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-[#5B3DF5] via-[#3B66F5] to-[#00A3FF] hover:opacity-95 text-white font-display font-bold text-base shadow-lg shadow-blue-950/50 flex items-center justify-center gap-2 cursor-pointer transition-opacity"
              >
                <LifeBuoy className="w-5 h-5" />
                Submit Rescue &amp; Triage Request
              </button>
            </form>
          ) : (
            <div className="space-y-5 py-2">
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/30 p-5 flex items-start gap-3.5">
                <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <h2 className="font-display text-lg font-bold text-white">
                    Rescue Ticket Logged · {submittedTicket.id}
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Assigned <strong className="text-white">{submittedTicket.priority}</strong> triage priority in{' '}
                    <strong className="text-white">{submittedTicket.zoneName}</strong>. Your request is now visible in the live Control Room queue.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl bg-[#070D1F] border border-white/10 p-4 text-xs">
                <div>
                  <span className="text-slate-400 block">Category</span>
                  <span className="text-white font-semibold mt-0.5 block">{submittedTicket.category}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">People</span>
                  <span className="text-white font-mono font-semibold mt-0.5 block tabular-nums">
                    {submittedTicket.peopleCount}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Depth</span>
                  <span className="text-white font-semibold mt-0.5 block">{submittedTicket.waterDepth}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Status</span>
                  <span className="text-amber-300 font-semibold mt-0.5 block">{submittedTicket.status}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onOpenControlRoom}
                  className="min-h-[46px] px-5 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] text-white font-semibold text-sm cursor-pointer"
                >
                  View in Control Room
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedTicket(null);
                    setNotes('');
                  }}
                  className="min-h-[46px] px-5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-sm cursor-pointer transition-colors"
                >
                  Submit Another Request
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Zone Assessment & Nearest Shelter */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl bg-[#0D1631] border border-white/10 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                Live Zone Assessment
              </span>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {selectedZone.activeTeams} teams active
              </span>
            </div>
            <h3 className="font-display text-lg font-bold text-white">{selectedZone.name}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">{selectedZone.aiSummary}</p>
            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/10 text-xs">
              <div>
                <span className="text-slate-400 block">Avg. Flood Depth</span>
                <span className="font-mono text-base font-bold text-white tabular-nums">
                  {selectedZone.waterDepthCm} cm
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Rainfall Rate</span>
                <span className="font-mono text-base font-bold text-sky-300 tabular-nums">
                  {selectedZone.rainfallMmHr} mm/hr
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl bg-[#0D1631] border border-white/10 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
              <Building2 className="w-4 h-4" />
              Nearest Open Relief Shelter
            </div>
            <h3 className="font-display text-base font-bold text-white">
              {recommendedShelter.name}
            </h3>
            <p className="text-xs text-slate-300">{recommendedShelter.facilities}</p>
            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
              <span>{recommendedShelter.distanceKm} km from center</span>
              <span>
                {recommendedShelter.occupancy}/{recommendedShelter.capacity} occupied
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
