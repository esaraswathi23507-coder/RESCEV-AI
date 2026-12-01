import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  UtensilsCrossed,
  Users,
  Pill,
  Plus,
  Minus,
  CheckCircle2,
  Droplets,
} from 'lucide-react';
import { FoodShelterFacility, INITIAL_FOOD_SHELTERS } from '../data/chennaiFloodData';
import { useLanguage } from '../i18n/LanguageContext';
import { HospitalMapSection } from './HospitalMapSection';
import { PhotoUploadWidget, UploadedMediaItem } from './PhotoUploadWidget';

interface FoodShelterViewProps {
  onBack: () => void;
  donorCaption?: string;
  onDonorCaptionChange?: (val: string) => void;
  donorPhotos?: UploadedMediaItem[];
  onDonorPhotosChange?: React.Dispatch<React.SetStateAction<UploadedMediaItem[]>>;
}

function useAnimatedCount(target: number): number {
  const [display, setDisplay] = useState<number>(target);

  useEffect(() => {
    const start = display;
    const diff = target - start;
    if (diff === 0) return;
    const duration = 420;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  return display;
}

const AnimatedPacketNumber: React.FC<{ value: number }> = ({ value }) => {
  const animated = useAnimatedCount(value);
  return <span className="font-mono tabular-nums">{animated.toLocaleString()}</span>;
};

export const FoodShelterView: React.FC<FoodShelterViewProps> = ({
  onBack,
  donorCaption: externalCaption,
  onDonorCaptionChange,
  donorPhotos: externalPhotos,
  onDonorPhotosChange,
}) => {
  const { t } = useLanguage();
  const [shelters, setShelters] = useState<FoodShelterFacility[]>(INITIAL_FOOD_SHELTERS);
  const [toast, setToast] = useState<string | null>(null);
  const [localCaption, setLocalCaption] = useState<string>('100 Food Packets Ready - Velachery');
  const [localPhotos, setLocalPhotos] = useState<UploadedMediaItem[]>([]);
  const donorCaption = externalCaption ?? localCaption;
  const setDonorCaption = onDonorCaptionChange ?? setLocalCaption;
  const donorPhotos = externalPhotos ?? localPhotos;
  const setDonorPhotos = onDonorPhotosChange ?? setLocalPhotos;

  const totalPeople = shelters.reduce((sum, s) => sum + s.peopleCount, 0);
  const totalPackets = shelters.reduce((sum, s) => sum + s.foodPackets, 0);

  const handleRequestFood = (id: string) => {
    const target = shelters.find((s) => s.id === id);
    if (!target) return;
    setShelters((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, foodPackets: Math.max(0, s.foodPackets - 50) }
          : s
      )
    );
    setToast(`Dispatched 50 meal packets from ${target.name} supply reserve.`);
  };

  const handleDonateFood = (id: string) => {
    const target = shelters.find((s) => s.id === id);
    if (!target) return;
    setShelters((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, foodPackets: Math.min(s.foodCapacity, s.foodPackets + 50) }
          : s
      )
    );
    setToast(`Thank you! +50 food packets added to ${target.name}.`);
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
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {t('Food & Relief Shelters', 'உணவு & நிவாரண முகாம்கள்')}
            </h1>
            <p className="text-sm text-slate-300">
              {t(
                'Live camp occupancy, food packet inventory, and medical supply availability.',
                'முகாம்களில் உள்ள மக்கள், உணவுப் பொட்டலங்கள் மற்றும் மருத்துவ வசதிகள்.'
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Animated Summary Counter Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-[#121D42] to-[#0B132B] border border-indigo-400/25 p-5">
          <p className="text-xs text-slate-400">Total Food Packets Available</p>
          <p className="font-display text-3xl font-extrabold text-sky-300 mt-1">
            <AnimatedPacketNumber value={totalPackets} />
          </p>
          <p className="text-xs text-slate-400 mt-1">Across 3 active Chennai camps</p>
        </div>

        <div className="rounded-2xl bg-[#0E1734] border border-white/10 p-5">
          <p className="text-xs text-slate-400">Citizens Sheltered</p>
          <p className="font-display text-3xl font-extrabold text-white mt-1 font-mono tabular-nums">
            {totalPeople}
          </p>
          <p className="text-xs text-emerald-400 mt-1">Hot meals &amp; dry bedding active</p>
        </div>

        <div className="rounded-2xl bg-[#0E1734] border border-white/10 p-5">
          <p className="text-xs text-slate-400">Medical Readiness</p>
          <p className="font-display text-2xl font-bold text-violet-300 mt-1">
            All 3 Camps Stocked
          </p>
          <p className="text-xs text-slate-400 mt-1">First aid, ORS &amp; insulin coolers</p>
        </div>
      </div>

      {toast && (
        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-400/30 px-4 py-3 text-xs sm:text-sm text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* 3 Shelter Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {shelters.map((shelter) => {
          const pct = Math.min(100, Math.round((shelter.foodPackets / shelter.foodCapacity) * 100));
          return (
            <div
              key={shelter.id}
              className="rounded-3xl bg-[#0E1734] border border-indigo-400/20 p-5 sm:p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">
                      {shelter.name}
                    </h2>
                    <p className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5 mt-1">
                      <Pill className="w-3.5 h-3.5" />
                      {shelter.medicineStatus}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6D28D9] to-[#00A3FF] flex items-center justify-center text-white shrink-0">
                    <UtensilsCrossed className="w-5 h-5" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-2xl bg-[#070D1F] border border-white/10 p-3.5">
                  <div>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-sky-400" />
                      People
                    </span>
                    <span className="font-mono text-lg font-bold text-white tabular-nums mt-0.5 block">
                      {shelter.peopleCount}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Droplets className="w-3.5 h-3.5 text-violet-400" />
                      Drinking Water
                    </span>
                    <span className="font-mono text-lg font-bold text-sky-300 tabular-nums mt-0.5 block">
                      {shelter.waterLitres}L
                    </span>
                  </div>
                </div>

                {/* Food Stock Progress Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">Food Available</span>
                    <span className="text-white font-bold">
                      <AnimatedPacketNumber value={shelter.foodPackets} /> packets
                    </span>
                  </div>
                  <div className="h-3 rounded-full bg-[#060B1A] overflow-hidden border border-white/5">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#6D28D9] via-[#3B82F6] to-[#00A3FF] transition-all duration-500 ease-out"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
                    <span>Stock Capacity</span>
                    <span>{pct}% ({shelter.foodCapacity} max)</span>
                  </div>
                </div>
              </div>

              {/* Request & Donate Food Buttons */}
              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => handleRequestFood(shelter.id)}
                  className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Minus className="w-3.5 h-3.5 text-amber-300" />
                  Request Food
                </button>
                <button
                  type="button"
                  onClick={() => handleDonateFood(shelter.id)}
                  className="min-h-[44px] px-3 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] hover:opacity-95 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-opacity whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Donate Food
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Donor Food / Shelter Photo Upload Section */}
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
          <label htmlFor="donor-caption" className="block text-xs font-medium text-slate-300 mb-1.5">
            Photo Caption
          </label>
          <input
            id="donor-caption"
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
            setDonorPhotos((prev) => [
              ...prev,
              ...newItems.map((m) => ({ ...m, caption: donorCaption || '100 Food Packets Ready - Velachery' })),
            ].slice(0, 3))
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

      {/* Nearest Hospitals - Live Location Map */}
      <HospitalMapSection />
    </div>
  );
};
