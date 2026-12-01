import React from 'react';
import { PhoneCall } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface EmergencyContactCard {
  id: string;
  number: string;
  telHref: string;
  labelEn: string;
  labelTa: string;
  descEn: string;
  descTa: string;
  tone: 'red' | 'green' | 'blue' | 'orange';
}

const EMERGENCY_CONTACTS: EmergencyContactCard[] = [
  {
    id: 'ec-112',
    number: '112',
    telHref: 'tel:112',
    labelEn: 'Police / Fire / Ambulance',
    labelTa: 'காவல் / தீயணைப்பு / ஆம்புலன்ஸ்',
    descEn: 'National Unified Emergency Dispatch',
    descTa: 'தேசிய ஒருங்கிணைந்த அவசர சேவை',
    tone: 'red',
  },
  {
    id: 'ec-108',
    number: '108',
    telHref: 'tel:108',
    labelEn: 'Ambulance',
    labelTa: 'அவசர மருத்துவ ஆம்புலன்ஸ்',
    descEn: '24/7 Medical & Critical Care Transport',
    descTa: '24/7 மருத்துவ மற்றும் அவசர சிகிச்சை வாகனம்',
    tone: 'green',
  },
  {
    id: 'ec-1070',
    number: '1070',
    telHref: 'tel:1070',
    labelEn: 'Flood Helpline Chennai',
    labelTa: 'சென்னை வெள்ள உதவி எண்',
    descEn: 'Tamil Nadu State Disaster Control Center',
    descTa: 'தமிழ்நாடு மாநில பேரிடர் கட்டுப்பாட்டு மையம்',
    tone: 'blue',
  },
  {
    id: 'ec-gcc',
    number: '044-28593990',
    telHref: 'tel:04428593990',
    labelEn: 'Corporation Control Room',
    labelTa: 'மாநகராட்சி கட்டுப்பாட்டு அறை',
    descEn: 'Greater Chennai Corporation Waterlogging Desk',
    descTa: 'பெருநகர சென்னை மாநகராட்சி வெள்ள மீட்பு மையம்',
    tone: 'orange',
  },
];

export const EmergencyContactsSection: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section aria-labelledby="emergency-contacts-heading" className="space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="emergency-contacts-heading"
          className="font-display text-lg sm:text-xl font-bold text-white"
        >
          {t('Emergency Numbers - One Tap Call', 'அவசர எண்கள் - ஒரு தட்டு அழைப்பு')}
        </h2>
        <span className="text-xs text-slate-400">
          {t('Tap CALL to open phone dialer immediately', 'உடனடியாக அழைக்க CALL பொத்தானை அழுத்தவும்')}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {EMERGENCY_CONTACTS.map((contact) => {
          const styles =
            contact.tone === 'red'
              ? {
                  card: 'from-[#2A0E18] via-[#1B0D1B] to-[#0E152E] border-red-500/45 hover:border-red-400',
                  iconBox: 'bg-red-500/20 border-red-400/40 text-red-400',
                  ping: 'bg-red-500',
                  num: 'text-red-300',
                  btn: 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 shadow-red-950/60',
                }
              : contact.tone === 'green'
              ? {
                  card: 'from-[#0B2620] via-[#0B1C24] to-[#0E152E] border-emerald-500/45 hover:border-emerald-400',
                  iconBox: 'bg-emerald-500/20 border-emerald-400/40 text-emerald-400',
                  ping: 'bg-emerald-500',
                  num: 'text-emerald-300',
                  btn: 'bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-500 hover:to-green-500 shadow-emerald-950/60',
                }
              : contact.tone === 'blue'
              ? {
                  card: 'from-[#0B1F3F] via-[#0C1836] to-[#0E152E] border-sky-500/45 hover:border-sky-400',
                  iconBox: 'bg-sky-500/20 border-sky-400/40 text-sky-400',
                  ping: 'bg-sky-400',
                  num: 'text-sky-300',
                  btn: 'bg-gradient-to-r from-blue-600 to-sky-500 hover:from-blue-500 hover:to-sky-400 shadow-blue-950/60',
                }
              : {
                  card: 'from-[#2A170B] via-[#1D1418] to-[#0E152E] border-orange-500/45 hover:border-orange-400',
                  iconBox: 'bg-orange-500/20 border-orange-400/40 text-orange-400',
                  ping: 'bg-orange-500',
                  num: 'text-orange-300',
                  btn: 'bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 shadow-orange-950/60',
                };

          return (
            <div
              key={contact.id}
              className={`rounded-3xl bg-gradient-to-br ${styles.card} border p-5 flex flex-col justify-between space-y-5 transition-all duration-200 shadow-lg shadow-black/30`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`relative w-11 h-11 rounded-2xl border flex items-center justify-center ${styles.iconBox}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`animate-ping absolute inset-1 rounded-xl opacity-35 ${styles.ping}`}
                    />
                    <PhoneCall className="relative z-10 w-5 h-5 animate-pulse" />
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">24/7 Toll-Free</span>
                </div>

                <div>
                  <p className={`font-mono text-2xl sm:text-3xl font-extrabold tracking-tight tabular-nums ${styles.num}`}>
                    {contact.number}
                  </p>
                  <h3 className="font-display font-bold text-white text-base mt-1">
                    {t(contact.labelEn, contact.labelTa)}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 leading-snug">
                    {t(contact.descEn, contact.descTa)}
                  </p>
                </div>
              </div>

              <a
                href={contact.telHref}
                className={`w-full min-h-[48px] px-4 rounded-2xl ${styles.btn} text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-all`}
              >
                <PhoneCall className="w-4 h-4 animate-pulse" />
                {t('CALL', 'அழைக்க')} · {contact.number}
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
};
