import React, { useState } from 'react';
import { AddResidentModal } from './components/AddResidentModal';
import { MobileBottomNav } from './components/Navbar';
import { NotificationDrawer } from './components/NotificationDrawer';
import { UserProfileModal } from './components/UserProfileModal';
import { RoomDetailModal } from './components/RoomDetailModal';
import { RoomQrCodeModal } from './components/RoomQrCodeModal';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { KostProvider, useKost } from './context/KostContext';
import { DamageReportsView } from './pages/DamageReportsView';
import { DashboardView } from './pages/DashboardView';
import { FacilitiesView } from './pages/FacilitiesView';
import { ImportDataView } from './pages/ImportDataView';
import { LoginView } from './pages/LoginView';
import { RegisteredUsersView } from './pages/RegisteredUsersView';
import { ResidentsView } from './pages/ResidentsView';
import { RoomsView } from './pages/RoomsView';
import { SettingsView } from './pages/SettingsView';
import { WifiReportsView } from './pages/WifiReportsView';
import { Room } from './types';

const MainApp: React.FC = () => {
  const {
    activeTab,
    selectedRoomId,
    setSelectedRoomId,
    toast,
    isAuthenticated,
    currentUser,
  } = useKost();

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isRoleSwitcherOpen, setIsRoleSwitcherOpen] = useState(false);
  const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState(false);
  const [isAddResidentModalOpen, setIsAddResidentModalOpen] = useState(false);
  const [addResidentDefaultRoomId, setAddResidentDefaultRoomId] = useState<string | null>(null);

  // Room QR Code Modal state
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [qrModalRoom, setQrModalRoom] = useState<Room | null>(null);

  const handleOpenAddResident = (roomId?: string) => {
    setAddResidentDefaultRoomId(roomId || null);
    setIsAddResidentModalOpen(true);
  };

  const handleOpenQrCode = (room?: Room) => {
    setQrModalRoom(room || null);
    setIsQrModalOpen(true);
  };

  // If not authenticated, display the Login View portal first
  if (!isAuthenticated) {
    return (
      <div className="font-sans">
        {toast && (
          <div className="fixed top-4 right-4 z-50 max-w-sm p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-800 flex items-center gap-3 animate-in slide-in-from-top-4 duration-200">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                toast.type === 'success'
                  ? 'bg-emerald-400'
                  : toast.type === 'warning'
                  ? 'bg-amber-400'
                  : toast.type === 'error'
                  ? 'bg-rose-400'
                  : 'bg-blue-400'
              }`}
            />
            <p className="text-xs font-medium leading-relaxed">{toast.text}</p>
          </div>
        )}
        <LoginView />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 flex font-sans selection:bg-emerald-500 selection:text-white transition-colors duration-200 relative overflow-hidden">
      {/* Background Decorative Ambient Blobs matching Login Dashboard in Dark Mode */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="fixed bottom-10 right-1/4 w-96 h-96 bg-cyan-500/5 dark:bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-0" />
      <div className="fixed top-1/2 right-10 w-72 h-72 bg-purple-500/5 dark:bg-purple-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

      {/* Toast Notification Banner */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 max-w-sm p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-800 flex items-center gap-3 animate-in slide-in-from-top-4 duration-200">
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              toast.type === 'success'
                ? 'bg-emerald-400'
                : toast.type === 'warning'
                ? 'bg-amber-400'
                : toast.type === 'error'
                ? 'bg-rose-400'
                : 'bg-blue-400'
            }`}
          />
          <p className="text-xs font-medium leading-relaxed">{toast.text}</p>
        </div>
      )}

      {/* Left Sidebar Navigation (Navbar Samping) */}
      <Sidebar
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onOpenRoleSwitcher={() => setIsRoleSwitcherOpen(true)}
        onOpenNotifications={() => setIsNotificationDrawerOpen(true)}
      />

      {/* Main Workspace Area (Offset by md:pl-64 for the side navbar) */}
      <div className="md:pl-64 flex-1 flex flex-col min-h-screen w-full overflow-x-hidden">
        {/* Sleek Top Header Bar */}
        <TopHeader
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenNotifications={() => setIsNotificationDrawerOpen(true)}
          onOpenRoleSwitcher={() => setIsRoleSwitcherOpen(true)}
        />

        {/* Viewport Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 md:pb-8">
          {activeTab === 'dashboard' && (
            <DashboardView
              onSelectRoom={(id) => setSelectedRoomId(id)}
              onOpenAddResident={() => handleOpenAddResident()}
              onOpenQrCode={(room) => handleOpenQrCode(room)}
            />
          )}
          {activeTab === 'rooms' && (
            <RoomsView
              onSelectRoom={(id) => setSelectedRoomId(id)}
              onOpenAddResident={(id) => handleOpenAddResident(id)}
              onOpenQrCode={(room) => handleOpenQrCode(room)}
            />
          )}
          {activeTab === 'residents' && (
            <ResidentsView
              onOpenAddResident={() => handleOpenAddResident()}
              onSelectRoom={(id) => setSelectedRoomId(id)}
            />
          )}
          {activeTab === 'wifi' && <WifiReportsView />}
          {activeTab === 'damage' && <DamageReportsView />}
          {activeTab === 'facilities' && <FacilitiesView />}
          {activeTab === 'import' && <ImportDataView />}
          {activeTab === 'registered-users' && currentUser.role === 'ADMIN' && (
            <RegisteredUsersView />
          )}
          {activeTab === 'settings' && <SettingsView />}
        </main>

        {/* Quiet Footer */}
        <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-6 text-xs text-slate-500 dark:text-slate-400 mb-20 md:mb-0 transition-colors">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800 dark:text-white">Kost Isnina UIN Jakarta</span>
              <span>·</span>
              <span>Sistem Manajemen & Pelaporan Resmi</span>
            </div>
            <p className="text-slate-400 dark:text-slate-500">
              58 Kamar · 11 Zona WiFi · Notifikasi WhatsApp Ibu Kost
            </p>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Navigation for thumb reach on mobile */}
      <MobileBottomNav />

      {/* Modals & Drawers */}
      <UserProfileModal
        isOpen={isRoleSwitcherOpen}
        onClose={() => setIsRoleSwitcherOpen(false)}
      />

      <NotificationDrawer
        isOpen={isNotificationDrawerOpen}
        onClose={() => setIsNotificationDrawerOpen(false)}
      />

      <RoomDetailModal
        roomId={selectedRoomId}
        onClose={() => setSelectedRoomId(null)}
        onOpenAddResident={(roomId) => handleOpenAddResident(roomId)}
        onOpenQrCode={(room) => handleOpenQrCode(room)}
      />

      <AddResidentModal
        isOpen={isAddResidentModalOpen}
        onClose={() => setIsAddResidentModalOpen(false)}
        defaultRoomId={addResidentDefaultRoomId}
      />

      <RoomQrCodeModal
        room={qrModalRoom}
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <KostProvider>
      <MainApp />
    </KostProvider>
  );
}
