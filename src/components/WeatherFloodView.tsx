import React from 'react';
import {
  ArrowLeft,
  CloudRain,
  Waves,
  Wind,
  Droplets,
  Building2,
} from 'lucide-react';
import {
  HOURLY_RAINFALL,
  RELIEF_SHELTERS,
  RESERVOIRS,
} from '../data/chennaiFloodData';
import { useLanguage } from '../i18n/LanguageContext';

interface WeatherFloodViewProps {
  onBack: () => void;
}

export const WeatherFloodView: React.FC<WeatherFloodViewProps> = ({ onBack }) => {
  const { t } = useLanguage();
  return (
    <div className="space-y-6">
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
            {t('Weather, Reservoirs & Shelters', 'வானிலை, நீர்த்தேக்கங்கள் & முகாம்கள்')}
          </h1>
          <p className="text-sm text-slate-300">
            {t(
              'Chennai Northeast Monsoon forecast, dam outflow telemetry, and open relief camps.',
              'சென்னை வடகிழக்கு பருவமழை முன்னறிவிப்பு, அணை நீர் திறப்பு மற்றும் முகாம்கள்.'
            )}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Rainfall Forecast */}
        <div className="lg:col-span-6 rounded-3xl bg-[#0E1734] border border-white/10 p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center text-sky-300">
                <CloudRain className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Hourly Rainfall Intensity
                </h2>
                <p className="text-xs text-slate-400">IMD Chennai Regional Met Center</p>
              </div>
            </div>
            <span className="font-mono text-xl font-bold text-sky-300 tabular-nums">
              44 mm/hr
            </span>
          </div>

          <div className="flex items-end gap-2.5 h-36 pt-4">
            {HOURLY_RAINFALL.map((slot) => {
              const heightPct = Math.round((slot.mm / 54) * 100);
              return (
                <div key={slot.hour} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[11px] font-mono text-slate-300 tabular-nums">
                    {slot.mm}
                  </span>
                  <div
                    className="w-full rounded-t-lg bg-gradient-to-t from-[#5B3DF5] to-[#00A3FF]"
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {slot.hour}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/10 text-xs">
            <div className="rounded-xl bg-[#070D1F] p-3">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Wind className="w-3.5 h-3.5 text-sky-400" />
                Wind Gusts
              </span>
              <span className="font-mono text-sm font-bold text-white mt-1 block tabular-nums">
                58 km/h NE
              </span>
            </div>
            <div className="rounded-xl bg-[#070D1F] p-3">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-violet-400" />
                Humidity
              </span>
              <span className="font-mono text-sm font-bold text-white mt-1 block tabular-nums">
                94%
              </span>
            </div>
            <div className="rounded-xl bg-[#070D1F] p-3">
              <span className="text-slate-400 block">High Tide</span>
              <span className="font-mono text-sm font-bold text-amber-300 mt-1 block tabular-nums">
                2.1m · 23:40
              </span>
            </div>
          </div>
        </div>

        {/* Reservoir Telemetry */}
        <div className="lg:col-span-6 rounded-3xl bg-[#0E1734] border border-white/10 p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-500/15 border border-violet-400/25 flex items-center justify-center text-violet-300">
              <Waves className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                Chennai Reservoir Storage
              </h2>
              <p className="text-xs text-slate-400">Live inflow and surplus gate discharge</p>
            </div>
          </div>

          <div className="space-y-4">
            {RESERVOIRS.map((res) => (
              <div key={res.id} className="rounded-2xl bg-[#070D1F] border border-white/10 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display font-semibold text-white text-sm">{res.name}</span>
                  <span
                    className={`text-xs font-semibold ${
                      res.status === 'Surplus Discharge'
                        ? 'text-red-400'
                        : res.status === 'High Storage'
                        ? 'text-amber-300'
                        : 'text-emerald-400'
                    }`}
                  >
                    {res.status} · {res.capacityPct}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#0D1631] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      res.capacityPct >= 90
                        ? 'bg-gradient-to-r from-amber-500 to-red-500'
                        : 'bg-gradient-to-r from-[#6D28D9] to-[#00A3FF]'
                    }`}
                    style={{ width: `${res.capacityPct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
                  <span>Inflow: {res.inflowCusecs.toLocaleString()} cusecs</span>
                  <span>Outflow: {res.outflowCusecs.toLocaleString()} cusecs</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Open Relief Shelters */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
          <Building2 className="w-5 h-5 text-sky-400" />
          Verified Open Relief Shelters
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {RELIEF_SHELTERS.map((shelter) => (
            <div
              key={shelter.id}
              className="rounded-2xl bg-[#0E1734] border border-white/10 p-4 sm:p-5 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs text-sky-300 font-medium">{shelter.zoneName}</p>
                  <h3 className="font-display font-bold text-white text-base mt-0.5">
                    {shelter.name}
                  </h3>
                </div>
                <span className="font-mono text-xs text-slate-300 tabular-nums shrink-0">
                  {shelter.distanceKm} km
                </span>
              </div>
              <p className="text-xs text-slate-300">{shelter.facilities}</p>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
                <span>Capacity: {shelter.occupancy} / {shelter.capacity} beds</span>
                <span className="text-emerald-400 font-sans font-semibold">
                  {shelter.capacity - shelter.occupancy} spots open
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
