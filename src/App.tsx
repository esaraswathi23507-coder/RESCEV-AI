import { useState } from 'react';
import { ShieldAlert, Languages } from 'lucide-react';
import {
  INITIAL_ALERTS,
  INITIAL_INCIDENTS,
  IncidentTicket,
  LiveAlertItem,
  NavTab,
  VOLUNTEER_NEEDS,
  VolunteerNeed,
} from './data/chennaiFloodData';
import { RescuevLogo } from './components/RescuevLogo';
import { BottomNav } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { NeedHelpView } from './components/NeedHelpView';
import { GiveHelpView } from './components/GiveHelpView';
import { ControlRoomView } from './components/ControlRoomView';
import { WeatherFloodView } from './components/WeatherFloodView';
import { AlertsView } from './components/AlertsView';
import { SecurityView } from './components/SecurityView';
import { FoodShelterView } from './components/FoodShelterView';
import { SatelliteView } from './components/SatelliteView';
import { SosModal } from './components/SosModal';
import { UploadedMediaItem } from './components/PhotoUploadWidget';
import { VoiceSosDraft } from './components/VoiceSosSection';
import { INITIAL_RESCUE_CHAT, RescueChatMessage } from './components/LiveRescueTrackingSection';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';

const TOP_NAV_LINKS: { id: NavTab; labelEn: string; labelTa: string }[] = [
  { id: 'home', labelEn: 'Home', labelTa: 'முகப்பு' },
  { id: 'need-help', labelEn: 'Need Help', labelTa: 'உதவி வேண்டும்' },
  { id: 'give-help', labelEn: 'Give Help', labelTa: 'உதவி செய்' },
  { id: 'control-room', labelEn: 'Control Room', labelTa: 'கட்டுப்பாட்டு அறை' },
  { id: 'alerts', labelEn: 'Alerts', labelTa: 'எச்சரிக்கை' },
  { id: 'security', labelEn: 'Security', labelTa: 'பாதுகாப்பு' },
  { id: 'food-shelter', labelEn: 'Food & Shelter', labelTa: 'உணவு & முகாம்' },
  { id: 'satellite', labelEn: 'Satellite', labelTa: 'செயற்கைக்கோள்' },
];

function RescuevAppShell() {
  const { lang, toggleLang, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [sosOpen, setSosOpen] = useState<boolean>(false);
  const [incidents, setIncidents] = useState<IncidentTicket[]>(INITIAL_INCIDENTS);
  const [needs, setNeeds] = useState<VolunteerNeed[]>(VOLUNTEER_NEEDS);
  const [activeVolunteersCount, setActiveVolunteersCount] = useState<number>(318);
  const [alerts, setAlerts] = useState<LiveAlertItem[]>(INITIAL_ALERTS);
  const [situationPhotos, setSituationPhotos] = useState<UploadedMediaItem[]>([]);
  const [donorCaption, setDonorCaption] = useState<string>('100 Food Packets Ready - Velachery');
  const [donorPhotos, setDonorPhotos] = useState<UploadedMediaItem[]>([]);
  const [riverPhotos, setRiverPhotos] = useState<UploadedMediaItem[]>([]);
  const [voiceDraft, setVoiceDraft] = useState<VoiceSosDraft | null>(null);
  const [chatMessages, setChatMessages] = useState<RescueChatMessage[]>(INITIAL_RESCUE_CHAT);

  const openIncidentCount = incidents.filter((i) => i.status === 'Open').length;

  const handleNavigate = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddTicket = (ticket: IncidentTicket) => {
    setIncidents((prev) => [ticket, ...prev]);
  };

  const handleDispatchUnit = (ticketId: string) => {
    setIncidents((prev) =>
      prev.map((item) =>
        item.id === ticketId
          ? {
              ...item,
              status: 'Dispatched',
              assignedUnit: `NDRF Boat-${Math.floor(10 + Math.random() * 19)}`,
            }
          : item
      )
    );
  };

  const handleResolveTicket = (ticketId: string) => {
    setIncidents((prev) =>
      prev.map((item) =>
        item.id === ticketId ? { ...item, status: 'Resolved' } : item
      )
    );
  };

  const handlePledgeNeed = (needId: string, amount: number) => {
    setNeeds((prev) =>
      prev.map((item) =>
        item.id === needId
          ? { ...item, fulfilled: Math.min(item.needed, item.fulfilled + amount) }
          : item
      )
    );
  };

  const handleRegisterVolunteer = () => {
    setActiveVolunteersCount((count) => count + 1);
  };

  const handleVoiceSosRecognized = (draft: Omit<VoiceSosDraft, 'ticketId'>): string => {
    const ticketId = `VOX-${Math.floor(4200 + Math.random() * 799)}`;
    const newTicket: IncidentTicket = {
      id: ticketId,
      zoneId: draft.zoneId,
      zoneName: draft.zoneName,
      category: draft.category,
      peopleCount: 3,
      waterDepth: draft.waterLevel,
      priority: 'Urgent',
      status: 'Open',
      reportedAt: 'Just now (Voice SOS)',
      notes: draft.notes,
    };
    setIncidents((prev) => [newTicket, ...prev]);
    setVoiceDraft({ ...draft, ticketId });
    return ticketId;
  };

  return (
    <div className="min-h-screen bg-[#060B1A] text-slate-100 relative overflow-x-hidden">
      {/* Subtle Dark Navy, Purple & Electric Blue Ambient Canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div className="absolute -top-40 -left-32 w-[480px] h-[480px] rounded-full bg-[#5B3DF5]/16 blur-[120px]" />
        <div className="absolute top-24 -right-32 w-[460px] h-[460px] rounded-full bg-[#00A3FF]/14 blur-[120px]" />
      </div>

      {/* Compact Sticky Top App Bar */}
      <header className="sticky top-0 z-30 h-14 bg-[#060B1A]/85 backdrop-blur-xl border-b border-indigo-300/12">
        <div className="max-w-6xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-xl shrink-0"
            aria-label="RESCUEV AI Home"
          >
            <RescuevLogo size="sm" />
          </button>

          <nav
            aria-label="Desktop navigation"
            className="hidden lg:flex items-center gap-4 xl:gap-5 text-xs xl:text-sm font-medium text-slate-300"
          >
            {TOP_NAV_LINKS.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavigate(link.id)}
                  className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white border-sky-400'
                      : 'border-transparent hover:text-white hover:border-white/25'
                  }`}
                >
                  {t(link.labelEn, link.labelTa)}
                </button>
              );
            })}
          </nav>

          {/* Right: Language Toggle + SOS Alert */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Toggle Tamil or English language"
              className="relative min-h-[38px] px-2.5 sm:px-3 rounded-xl bg-[#0E1734] hover:bg-[#142047] border border-indigo-400/30 text-[11px] sm:text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer transition-all duration-200 whitespace-nowrap shrink-0 overflow-hidden"
            >
              <Languages className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span className="relative flex items-center gap-1">
                <span
                  className={`transition-all duration-200 ${
                    lang === 'ta' ? 'text-sky-300 font-bold scale-105' : 'text-slate-400'
                  }`}
                >
                  தமிழ்
                </span>
                <span className="text-slate-500">/</span>
                <span
                  className={`transition-all duration-200 ${
                    lang === 'en' ? 'text-sky-300 font-bold scale-105' : 'text-slate-400'
                  }`}
                >
                  English
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSosOpen(true)}
              className="min-h-[38px] px-3 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-red-950/50 cursor-pointer transition-colors whitespace-nowrap shrink-0"
            >
              <ShieldAlert className="w-4 h-4" />
              <span className="hidden xs:inline sm:inline">{t('SOS Alert', 'SOS அவசரம்')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Content Container */}
      <main
        key={lang}
        className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-28 md:pb-28 transition-opacity duration-200"
      >
        {activeTab === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onTriggerSos={() => setSosOpen(true)}
            onVoiceSosRecognized={handleVoiceSosRecognized}
            openIncidentCount={openIncidentCount}
            activeVolunteersCount={activeVolunteersCount}
          />
        )}

        {activeTab === 'need-help' && (
          <NeedHelpView
            onBack={() => handleNavigate('home')}
            onSubmitTicket={handleAddTicket}
            onTriggerSos={() => setSosOpen(true)}
            onOpenControlRoom={() => handleNavigate('control-room')}
            voiceDraft={voiceDraft}
          />
        )}

        {activeTab === 'give-help' && (
          <GiveHelpView
            onBack={() => handleNavigate('home')}
            needs={needs}
            onPledgeNeed={handlePledgeNeed}
            onRegisterVolunteer={handleRegisterVolunteer}
            activeVolunteersCount={activeVolunteersCount}
            donorCaption={donorCaption}
            onDonorCaptionChange={setDonorCaption}
            donorPhotos={donorPhotos}
            onDonorPhotosChange={setDonorPhotos}
          />
        )}

        {activeTab === 'control-room' && (
          <ControlRoomView
            onBack={() => handleNavigate('home')}
            incidents={incidents}
            onDispatchUnit={handleDispatchUnit}
            onResolveTicket={handleResolveTicket}
            situationPhotos={situationPhotos}
            onSituationPhotosChange={setSituationPhotos}
            chatMessages={chatMessages}
            onChatMessagesChange={setChatMessages}
          />
        )}

        {activeTab === 'alerts' && (
          <AlertsView
            onBack={() => handleNavigate('home')}
            alerts={alerts}
            onAlertsChange={setAlerts}
          />
        )}

        {activeTab === 'security' && (
          <SecurityView
            onBack={() => handleNavigate('home')}
            situationPhotos={situationPhotos}
          />
        )}

        {activeTab === 'food-shelter' && (
          <FoodShelterView
            onBack={() => handleNavigate('home')}
            donorCaption={donorCaption}
            onDonorCaptionChange={setDonorCaption}
            donorPhotos={donorPhotos}
            onDonorPhotosChange={setDonorPhotos}
          />
        )}

        {activeTab === 'satellite' && (
          <SatelliteView
            onBack={() => handleNavigate('home')}
            riverPhotos={riverPhotos}
            onRiverPhotosChange={setRiverPhotos}
          />
        )}

        {activeTab === 'weather' && (
          <WeatherFloodView onBack={() => handleNavigate('home')} />
        )}
      </main>

      {/* Responsive Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleNavigate}
        openIncidentCount={openIncidentCount}
        alertCount={alerts.length}
      />

      {/* SOS Emergency Modal */}
      <SosModal
        isOpen={sosOpen}
        onClose={() => setSosOpen(false)}
        onDispatchSos={handleAddTicket}
        onOpenControlRoom={() => handleNavigate('control-room')}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <RescuevAppShell />
    </LanguageProvider>
  );
}
