import React, { useEffect, useState } from 'react';
import {
  Hospital,
  Navigation,
  PhoneCall,
  BedDouble,
  MapPin,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface HospitalItem {
  id: string;
  name: string;
  distanceKm: number;
  bedsAvailable: number;
  statusTone: 'green' | 'orange';
  phoneHref: string;
  coords: { x: number; y: number };
}

const CHENNAI_HOSPITALS: HospitalItem[] = [
  {
    id: 'hosp-apollo',
    name: 'Apollo Greams Road',
    distanceKm: 2.3,
    bedsAvailable: 12,
    statusTone: 'green',
    phoneHref: 'tel:108',
    coords: { x: 54, y: 42 },
  },
  {
    id: 'hosp-omandurar',
    name: 'Omandurar Govt Hospital',
    distanceKm: 3.1,
    bedsAvailable: 25,
    statusTone: 'green',
    phoneHref: 'tel:108',
    coords: { x: 64, y: 31 },
  },
  {
    id: 'hosp-stanley',
    name: 'Stanley Hospital',
    distanceKm: 4.5,
    bedsAvailable: 8,
    statusTone: 'orange',
    phoneHref: 'tel:108',
    coords: { x: 68, y: 18 },
  },
  {
    id: 'hosp-global',
    name: 'Global Hospital Perumbakkam',
    distanceKm: 5.2,
    bedsAvailable: 15,
    statusTone: 'green',
    phoneHref: 'tel:108',
    coords: { x: 46, y: 80 },
  },
];

const START_AMBULANCE_POS = { x: 26, y: 60 };

export const HospitalMapSection: React.FC = () => {
  const { t } = useLanguage();
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>('hosp-apollo');
  const [ambProgress, setAmbProgress] = useState<number>(0);
  const [dispatchedNote, setDispatchedNote] = useState<string | null>(null);

  const selectedHospital =
    CHENNAI_HOSPITALS.find((h) => h.id === selectedHospitalId) ?? CHENNAI_HOSPITALS[0];

  // Continuous smooth ambulance movement loop toward selected hospital
  useEffect(() => {
    const timer = window.setInterval(() => {
      setAmbProgress((prev) => (prev >= 1 ? 0 : Number((prev + 0.02).toFixed(3))));
    }, 80);
    return () => window.clearInterval(timer);
  }, [selectedHospitalId]);

  const ambX =
    START_AMBULANCE_POS.x +
    (selectedHospital.coords.x - START_AMBULANCE_POS.x) * ambProgress;
  const ambY =
    START_AMBULANCE_POS.y +
    (selectedHospital.coords.y - START_AMBULANCE_POS.y) * ambProgress;

  const handleNavigate = (hospital: HospitalItem) => {
    setSelectedHospitalId(hospital.id);
    setAmbProgress(0);
    setDispatchedNote(`Routing ambulance to ${hospital.name} (${hospital.distanceKm} km).`);
  };

  return (
    <section aria-labelledby="hospital-map-heading" className="space-y-5 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-sky-500 flex items-center justify-center text-white shrink-0">
            <Hospital className="w-5 h-5" />
          </div>
          <div>
            <h2
              id="hospital-map-heading"
              className="font-display text-xl sm:text-2xl font-bold text-white"
            >
              {t('Nearest Hospitals - Live Location Map', 'அருகிலுள்ள மருத்துவமனைகள் - நேரடி வரைபடம்')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              {t(
                'Live emergency bed availability & active ambulance routing across Chennai.',
                'சென்னையில் அவசர படுக்கை வசதி மற்றும் ஆம்புலன்ஸ் வழித்தடம்.'
              )}
            </p>
          </div>
        </div>

        <a
          href="tel:108"
          className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-green-500 hover:opacity-95 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-lg shadow-emerald-950/50 whitespace-nowrap"
        >
          <PhoneCall className="w-4 h-4 animate-pulse" />
          {t('Call Ambulance 108', '108 ஆம்புலன்ஸ் அழைக்க')}
        </a>
      </div>

      {dispatchedNote && (
        <div className="rounded-xl bg-sky-500/10 border border-sky-400/35 px-4 py-2.5 text-xs sm:text-sm text-sky-200 flex items-center gap-2">
          <Navigation className="w-4 h-4 text-sky-400 shrink-0" />
          <span>{dispatchedNote}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive Chennai Map with Hospital Pins & Moving Ambulance */}
        <div className="lg:col-span-5 rounded-3xl bg-[#0D1631] border border-indigo-400/20 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">Chennai Medical Corridor</span>
            <span className="font-mono text-emerald-300">Ambulance 108 En Route</span>
          </div>

          <div className="relative rounded-2xl bg-[#060B1A] border border-white/10 overflow-hidden aspect-[4/3]">
            <svg viewBox="0 0 100 100" className="w-full h-full" role="img" aria-label="Chennai hospitals live map">
              <defs>
                <linearGradient id="hosp-coast" x1="78" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#0C244E" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#071530" stopOpacity="0.95" />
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

              {/* Coastline */}
              <path
                d="M80 0 C78 24, 76 48, 73 70 C71 84, 70 92, 69 100 L100 100 L100 0 Z"
                fill="url(#hosp-coast)"
              />

              {/* Rivers */}
              <path d="M10 38 C32 42, 54 42, 76 38" fill="none" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth="0.9" />
              <path d="M12 72 C32 66, 52 60, 74 56" fill="none" stroke="#818CF8" strokeOpacity="0.35" strokeWidth="0.9" />

              {/* Active Ambulance Route Dashed Line */}
              <line
                x1={START_AMBULANCE_POS.x}
                y1={START_AMBULANCE_POS.y}
                x2={selectedHospital.coords.x}
                y2={selectedHospital.coords.y}
                stroke="#38BDF8"
                strokeWidth="0.9"
                strokeDasharray="2 1.5"
              />

              {/* Rescue Pickup Origin */}
              <circle cx={START_AMBULANCE_POS.x} cy={START_AMBULANCE_POS.y} r="2.2" fill="#A78BFA" />
              <text
                x={START_AMBULANCE_POS.x}
                y={START_AMBULANCE_POS.y + 5.2}
                fill="#C4B5FD"
                fontSize="2.8"
                textAnchor="middle"
              >
                Pickup
              </text>

              {/* Hospital Pins */}
              {CHENNAI_HOSPITALS.map((hosp) => {
                const isSelected = hosp.id === selectedHospitalId;
                const pinColor = hosp.statusTone === 'green' ? '#22C55E' : '#F97316';
                return (
                  <g
                    key={hosp.id}
                    onClick={() => handleNavigate(hosp)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        cx={hosp.coords.x}
                        cy={hosp.coords.y}
                        r="6.5"
                        fill={pinColor}
                        fillOpacity="0.22"
                        className="animate-ping"
                      />
                    )}
                    <circle
                      cx={hosp.coords.x}
                      cy={hosp.coords.y}
                      r={isSelected ? 3.6 : 2.8}
                      fill={pinColor}
                      stroke="#FFFFFF"
                      strokeWidth="0.8"
                    />
                    <text
                      x={hosp.coords.x}
                      y={hosp.coords.y - 4.6}
                      fill="#F8FAFC"
                      fontSize="2.9"
                      fontWeight={isSelected ? '700' : '500'}
                      textAnchor="middle"
                    >
                      {hosp.name.split(' ')[0]}
                    </text>
                  </g>
                );
              })}

              {/* Moving Animated Ambulance Marker */}
              <g transform={`translate(${ambX}, ${ambY})`}>
                <circle cx="0" cy="0" r="4.8" fill="#EF4444" fillOpacity="0.28" />
                <rect x="-3.4" y="-2.2" width="6.8" height="4.4" rx="1.2" fill="#FFFFFF" stroke="#EF4444" strokeWidth="0.7" />
                <line x1="-1.2" y1="0" x2="1.2" y2="0" stroke="#EF4444" strokeWidth="0.9" />
                <line x1="0" y1="-1.2" x2="0" y2="1.2" stroke="#EF4444" strokeWidth="0.9" />
              </g>
            </svg>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-300">
            <span className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              Target: <strong className="text-white">{selectedHospital.name}</strong>
            </span>
            <span className="font-mono text-sky-300 tabular-nums">
              {selectedHospital.distanceKm} km
            </span>
          </div>
        </div>

        {/* 4 Hospital Cards */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {CHENNAI_HOSPITALS.map((hosp) => {
            const isGreen = hosp.statusTone === 'green';
            const isSelected = hosp.id === selectedHospitalId;

            return (
              <div
                key={hosp.id}
                className={`rounded-2xl bg-[#0E1734] border p-4 sm:p-5 flex flex-col justify-between space-y-4 transition-all ${
                  isSelected
                    ? 'border-sky-400/60 shadow-lg shadow-blue-950/40'
                    : 'border-white/10'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide border ${
                        isGreen
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/40'
                          : 'bg-orange-500/15 text-orange-300 border-orange-400/40'
                      }`}
                    >
                      {isGreen ? 'GREEN · READY' : 'ORANGE · LIMITED'}
                    </span>
                    <span className="font-mono text-xs text-sky-300 tabular-nums">
                      {hosp.distanceKm} km
                    </span>
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-bold text-white">
                    {hosp.name}
                  </h3>

                  <p className="text-xs sm:text-sm font-medium text-slate-200 flex items-center gap-1.5 font-mono tabular-nums">
                    <BedDouble className={`w-4 h-4 ${isGreen ? 'text-emerald-400' : 'text-orange-300'}`} />
                    {hosp.bedsAvailable} Beds Available
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => handleNavigate(hosp)}
                    className="min-h-[42px] px-3 rounded-xl bg-gradient-to-r from-[#5B3DF5] to-[#00A3FF] hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Navigate
                  </button>
                  <a
                    href={hosp.phoneHref}
                    className="min-h-[42px] px-3 rounded-xl bg-white/10 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    Call
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
