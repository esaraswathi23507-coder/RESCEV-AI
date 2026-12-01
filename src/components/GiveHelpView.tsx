import React, { useEffect, useRef, useState } from 'react';
import {
  HandHeart,
  ArrowLeft,
  CheckCircle2,
  PackageCheck,
  Truck,
  Crown,
  Award,
  UserPlus,
} from 'lucide-react';
import { CHENNAI_ZONES, VolunteerNeed } from '../data/chennaiFloodData';
import { useLanguage } from '../i18n/LanguageContext';
import { PhotoUploadWidget, UploadedMediaItem } from './PhotoUploadWidget';

interface GiveHelpViewProps {
  onBack: () => void;
  needs: VolunteerNeed[];
  onPledgeNeed: (needId: string, amount: number) => void;
  onRegisterVolunteer: (name: string, role: string, zone: string) => void;
  activeVolunteersCount: number;
  donorCaption?: string;
  onDonorCaptionChange?: (val: string) => void;
  donorPhotos?: UploadedMediaItem[];
  onDonorPhotosChange?: React.Dispatch<React.SetStateAction<UploadedMediaItem[]>>;
}

interface TopHero {
  rank: number;
  name: string;
  zone: string;
  points: number;
  badge?: 'GOLD' | 'SILVER';
  photo: string;
}

const TOP_HEROES: TopHero[] = [
  {
    rank: 1,
    name: 'Arjun',
    zone: 'Velachery',
    points: 450,
    badge: 'GOLD',
    photo: '/src/assets/images/hero_arjun_chennai_1796105274128.jpg',
  },
  {
    rank: 2,
    name: 'Divya',
    zone: 'Tambaram',
    points: 380,
    badge: 'SILVER',
    photo: '/src/assets/images/hero_divya_chennai_1796105275442.jpg',
  },
  {
    rank: 3,
    name: 'Karthik',
    zone: 'Adyar',
    points: 320,
    photo: '/src/assets/images/hero_karthik_chennai_1796105274918.jpg',
  },
  {
    rank: 4,
    name: 'Meena',
    zone: 'T.Nagar',
    points: 280,
    photo: '/src/assets/images/hero_meena_chennai_1796105274955.jpg',
  },
  {
    rank: 5,
    name: 'Ravi',
    zone: 'Anna Nagar',
    points: 250,
    photo: '/src/assets/images/hero_ravi_chennai_1796105275632.jpg',
  },
];

export const GiveHelpView: React.FC<GiveHelpViewProps> = ({
  onBack,
  needs,
  onPledgeNeed,
  onRegisterVolunteer,
  activeVolunteersCount,
  donorCaption: externalCaption,
  onDonorCaptionChange,
  donorPhotos: externalPhotos,
  onDonorPhotosChange,
}) => {
  const { t } = useLanguage();
  const [filterCat, setFilterCat] = useState<string>('All');
  const [volunteerName, setVolunteerName] = useState<string>('');
  const [volunteerRole, setVolunteerRole] = useState<string>('Boat / Water Rescue Crew');
  const [volunteerZone, setVolunteerZone] = useState<string>('Velachery & Pallikaranai');
  const [registeredMsg, setRegisteredMsg] = useState<string | null>(null);
  const [recentPledgeId, setRecentPledgeId] = useState<string | null>(null);
  const [animateLeaderboard, setAnimateLeaderboard] = useState<boolean>(false);
  const [brokenPhotos, setBrokenPhotos] = useState<Record<number, boolean>>({});
  const [localCaption, setLocalCaption] = useState<string>('100 Food Packets Ready - Velachery');
  const [localPhotos, setLocalPhotos] = useState<UploadedMediaItem[]>([]);
  const donorCaption = externalCaption ?? localCaption;
  const setDonorCaption = onDonorCaptionChange ?? setLocalCaption;
  const donorPhotos = externalPhotos ?? localPhotos;
  const setDonorPhotos = onDonorPhotosChange ?? setLocalPhotos;

  const formRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setAnimateLeaderboard(true), 80);
    return () => window.clearTimeout(t);
  }, []);

  const categories = ['All', 'Boats & Gear', 'Food & Water', 'Medical', 'Transport'];
  const filteredNeeds =
    filterCat === 'All' ? needs : needs.filter((n) => n.category === filterCat);

  const handleVolunteerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = volunteerName.trim() || 'Chennai Responder';
    onRegisterVolunteer(cleanName, volunteerRole, volunteerZone);
    setRegisteredMsg(`${cleanName} registered for ${volunteerRole} in ${volunteerZone}.`);
    setVolunteerName('');
  };

  const handlePledge = (id: string) => {
    onPledgeNeed(id, 5);
    setRecentPledgeId(id);
  };

  const scrollToJoinForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => nameInputRef.current?.focus(), 350);
  };

  return (
    <div className="space-y-8">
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
              {t('Give Help · Volunteer & Supplies', 'உதவி செய் · தன்னார்வலர் & பொருட்கள்')}
            </h1>
            <p className="text-sm text-slate-300">
              {activeVolunteersCount} {t('verified responders active across Chennai flood corridors.', 'தன்னார்வலர்கள் சென்னை மீட்புப் பணியில் உள்ளனர்.')}
            </p>
          </div>
        </div>
      </div>

      {/* Volunteer Leaderboard: Top Heroes of Chennai */}
      <section
        aria-labelledby="heroes-leaderboard-heading"
        className="rounded-3xl bg-gradient-to-br from-[#121D42] via-[#0D1631] to-[#16133B] border border-indigo-400/25 p-5 sm:p-6 space-y-5 shadow-xl shadow-black/35"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-slate-950 shrink-0 shadow-md shadow-amber-950/40">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="heroes-leaderboard-heading"
                className="font-display text-lg sm:text-xl font-bold text-white"
              >
                {t('Top Heroes of Chennai', 'சென்னையின் சிறந்த நாயகர்கள்')}
              </h2>
              <p className="text-xs text-slate-300">
                {t(
                  'Community rescue points earned through verified relief missions & deliveries',
                  'மீட்புப் பணிகள் மூலம் பெற்ற சமூக சேவை புள்ளிகள்'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={scrollToJoinForm}
            className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#00A3FF] hover:opacity-95 text-white text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-opacity whitespace-nowrap shadow-lg shadow-indigo-950/50"
          >
            <UserPlus className="w-4 h-4" />
            {t('Join as Volunteer', 'தன்னார்வலராக இணைக')}
          </button>
        </div>

        <div className="space-y-3">
          {TOP_HEROES.map((hero) => {
            const pct = Math.round((hero.points / 450) * 100);
            const isFirst = hero.rank === 1;
            const isGold = hero.badge === 'GOLD';
            const isSilver = hero.badge === 'SILVER';

            return (
              <div
                key={hero.rank}
                className={`rounded-2xl p-3.5 sm:p-4 border transition-all ${
                  isFirst
                    ? 'bg-gradient-to-r from-[#1A244D] via-[#131C3E] to-[#1D1847] border-amber-400/45 shadow-lg shadow-amber-950/20'
                    : 'bg-[#080F24]/90 border-white/10'
                }`}
              >
                <div className="flex items-center gap-3.5 sm:gap-4">
                  {/* Rank & Crown for No. 1 */}
                  <div className="w-8 flex flex-col items-center justify-center shrink-0">
                    {isFirst ? (
                      <Crown className="w-5 h-5 text-amber-400 animate-bounce" />
                    ) : (
                      <span className="font-mono text-sm font-bold text-slate-400 tabular-nums">
                        #{hero.rank}
                      </span>
                    )}
                  </div>

                  {/* Photo Avatar with Fallback */}
                  <div
                    className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl overflow-hidden shrink-0 border-2 ${
                      isGold
                        ? 'border-amber-400'
                        : isSilver
                        ? 'border-slate-300'
                        : 'border-indigo-400/30'
                    }`}
                  >
                    {!brokenPhotos[hero.rank] ? (
                      <img
                        src={hero.photo}
                        alt={`${hero.name} from ${hero.zone}`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenPhotos((prev) => ({ ...prev, [hero.rank]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#5B3DF5] to-[#00A3FF] flex items-center justify-center font-display font-bold text-white text-lg">
                        {hero.name[0]}
                      </div>
                    )}
                  </div>

                  {/* Name, Zone, Badge & Animated Progress Bar */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <span className="font-display font-bold text-white text-base truncate">
                          {hero.rank}. {hero.name}
                        </span>
                        <span className="text-xs text-slate-400">· {hero.zone}</span>

                        {hero.badge && (
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wider ${
                              isGold
                                ? 'bg-amber-400/20 text-amber-300 border border-amber-400/50'
                                : 'bg-slate-300/15 text-slate-200 border border-slate-300/40'
                            }`}
                          >
                            <Award className="w-3 h-3" />
                            {hero.badge}
                          </span>
                        )}
                      </div>

                      <span className="font-mono text-sm font-bold text-sky-300 tabular-nums whitespace-nowrap">
                        {hero.points} Points
                      </span>
                    </div>

                    {/* Animated Progress Bar */}
                    <div className="h-2 w-full rounded-full bg-[#050917] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ease-out ${
                          isGold
                            ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-300'
                            : isSilver
                            ? 'bg-gradient-to-r from-slate-300 to-sky-300'
                            : 'bg-gradient-to-r from-[#6D28D9] to-[#00A3FF]'
                        }`}
                        style={{ width: animateLeaderboard ? `${pct}%` : '0%' }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Urgent Zone Resource Needs */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <PackageCheck className="w-5 h-5 text-sky-400" />
              Urgent Zone Resource Needs
            </h2>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  filterCat === cat
                    ? 'bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] text-white'
                    : 'bg-[#0E1734] text-slate-300 border border-white/10 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredNeeds.map((need) => {
              const pct = Math.min(100, Math.round((need.fulfilled / need.needed) * 100));
              const isComplete = need.fulfilled >= need.needed;
              return (
                <div
                  key={need.id}
                  className="rounded-2xl bg-[#0E1734] border border-white/10 p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-400">
                        {need.zoneName} · {need.category}
                      </p>
                      <h3 className="font-display font-bold text-white text-base mt-0.5">
                        {need.item}
                      </h3>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        need.urgency === 'Urgent' ? 'text-amber-300' : 'text-sky-300'
                      }`}
                    >
                      {need.urgency} Need
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono text-slate-300 tabular-nums">
                      <span>
                        {need.fulfilled} / {need.needed} {need.unit} pledged
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#060B1A] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#6D28D9] to-[#00A3FF] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    {recentPledgeId === need.id ? (
                      <span className="text-xs text-emerald-400 font-medium flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        Pledge recorded (+5 {need.unit})
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">
                        Drop-off: GCC Ward Staging Hub
                      </span>
                    )}

                    <button
                      type="button"
                      disabled={isComplete}
                      onClick={() => handlePledge(need.id)}
                      className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                        isComplete
                          ? 'bg-emerald-500/15 text-emerald-300 cursor-default'
                          : 'bg-white/10 hover:bg-gradient-to-r hover:from-[#5B3DF5] hover:to-[#00A3FF] text-white cursor-pointer'
                      }`}
                    >
                      {isComplete ? 'Target Met' : `Pledge +5 ${need.unit}`}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Volunteer Dispatch Registration */}
        <div
          ref={formRef}
          className="lg:col-span-5 rounded-3xl bg-gradient-to-b from-[#131D42] to-[#0B132B] border border-indigo-400/25 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#2563EB] flex items-center justify-center text-white">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Join Field Rescue Team
              </h2>
              <p className="text-xs text-slate-300">
                Deploy equipment, 4x4 transport, or medical support
              </p>
            </div>
          </div>

          <form onSubmit={handleVolunteerSubmit} className="space-y-4">
            <div>
              <label htmlFor="vol-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                Full Name or Organization
              </label>
              <input
                ref={nameInputRef}
                id="vol-name"
                type="text"
                required
                value={volunteerName}
                onChange={(e) => setVolunteerName(e.target.value)}
                placeholder="e.g., Karthik S. / Madras Boat Club"
                className="w-full h-11 px-3.5 rounded-xl bg-[#070D1F] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
            </div>

            <div>
              <label htmlFor="vol-role" className="block text-xs font-medium text-slate-300 mb-1.5">
                Support Capability
              </label>
              <select
                id="vol-role"
                value={volunteerRole}
                onChange={(e) => setVolunteerRole(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#070D1F] border border-white/15 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-400"
              >
                <option>Boat / Water Rescue Crew</option>
                <option>4x4 High-Clearance Transport</option>
                <option>Paramedic / First-Aid Nurse</option>
                <option>Relief Camp Food Distribution</option>
              </select>
            </div>

            <div>
              <label htmlFor="vol-zone" className="block text-xs font-medium text-slate-300 mb-1.5">
                Preferred Chennai Sector
              </label>
              <select
                id="vol-zone"
                value={volunteerZone}
                onChange={(e) => setVolunteerZone(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#070D1F] border border-white/15 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-400"
              >
                {CHENNAI_ZONES.map((z) => (
                  <option key={z.id} value={z.name}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#2563EB] hover:opacity-95 text-white font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-opacity"
            >
              <HandHeart className="w-4 h-4" />
              Register for Dispatch
            </button>
          </form>

          {registeredMsg && (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-3.5 text-xs text-emerald-300 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{registeredMsg}</span>
            </div>
          )}
        </div>
      </div>

      {/* Donor Food / Shelter Photo Upload (Synced with Food & Shelter Tab) */}
      <section className="rounded-3xl bg-[#0E1734] border border-indigo-400/25 p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-white">
            📸 Upload Food / Shelter Photo
          </h2>
          <p className="text-xs sm:text-sm text-slate-300">
            Donors can upload photos of food packets, water bottles, or shelter rooms for coordination.
          </p>
        </div>

        <div>
          <label htmlFor="givehelp-donor-caption" className="block text-xs font-medium text-slate-300 mb-1.5">
            Photo Caption
          </label>
          <input
            id="givehelp-donor-caption"
            type="text"
            value={donorCaption}
            onChange={(e) => setDonorCaption(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl bg-[#070D1F] border border-white/15 text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </div>

        <PhotoUploadWidget
          title="Upload Food Packets, Water Bottles, or Shelter Room Photo"
          items={donorPhotos}
          onAddItems={(newItems) =>
            setDonorPhotos((prev) =>
              [
                ...prev,
                ...newItems.map((m) => ({
                  ...m,
                  caption: donorCaption || '100 Food Packets Ready - Velachery',
                })),
              ].slice(0, 3)
            )
          }
          onRemoveItem={(id) => setDonorPhotos((prev) => prev.filter((m) => m.id !== id))}
          maxItems={3}
          successMessage={`Uploaded! Caption: "${donorCaption || '100 Food Packets Ready - Velachery'}"`}
        />

        {donorPhotos.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {donorPhotos.map((photo) => (
              <div
                key={photo.id}
                className="rounded-2xl bg-[#070D1F] border border-white/15 overflow-hidden"
              >
                <img
                  src={photo.dataUrl}
                  alt={photo.caption ?? donorCaption}
                  className="w-full h-36 object-cover"
                />
                <div className="p-3">
                  <p className="text-xs font-bold text-white">
                    {photo.caption ?? '100 Food Packets Ready - Velachery'}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5">{photo.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
