import React, { lazy, Suspense, useState } from 'react';
import { useSmoothScroll } from './components/GlassMotion';
import { AddResidentModal } from './components/AddResidentModal';
import { MobileBottomNav } from './components/Navbar';
import { NotificationDrawer } from './components/NotificationDrawer';
import { UserProfileModal } from './components/UserProfileModal';
import { RoomDetailModal } from './components/RoomDetailModal';
import { RoomQrCodeModal } from './components/RoomQrCodeModal';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { KostProvider, useKost } from './context/KostContext';
import { LoginView } from './pages/LoginView';
import { Room } from './types';

const DamageReportsView = lazy(() => import('./pages/DamageReportsView').then((module) => ({ default: module.DamageReportsView })));
const DashboardView = lazy(() => import('./pages/DashboardView').then((module) => ({ default: module.DashboardView })));
const FacilitiesView = lazy(() => import('./pages/FacilitiesView').then((module) => ({ default: module.FacilitiesView })));
const ImportDataView = lazy(() => import('./pages/ImportDataView').then((module) => ({ default: module.ImportDataView })));
const RegisteredUsersView = lazy(() => import('./pages/RegisteredUsersView').then((module) => ({ default: module.RegisteredUsersView })));
const ResidentsView = lazy(() => import('./pages/ResidentsView').then((module) => ({ default: module.ResidentsView })));
const RoomsView = lazy(() => import('./pages/RoomsView').then((module) => ({ default: module.RoomsView })));
const SettingsView = lazy(() => import('./pages/SettingsView').then((module) => ({ default: module.SettingsView })));
const WifiReportsView = lazy(() => import('./pages/WifiReportsView').then((module) => ({ default: module.WifiReportsView })));

const MainApp: React.FC = () => {
  const {
    activeTab,
    selectedRoomId,
    setSelectedRoomId,
    toast,
    isAuthenticated,
    currentUser,
    syncError,
    reportLink,
  } = useKost();

  useSmoothScroll(isAuthenticated ? activeTab + (reportLink?.id || reportLink?.roomNumber || '') : 'login');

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
          <div role="status" className="fixed top-4 right-4 z-[60] max-w-sm p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-800 flex items-center gap-3 animate-in slide-in-from-top-4 duration-200">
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
    <div className="glass-stage glass-workspace min-h-screen flex font-sans selection:bg-emerald-500 selection:text-white relative overflow-x-clip">
      {/* Toast Notification Banner */}
      {toast && (
        <div role="status" className="fixed top-4 right-4 z-[60] max-w-sm p-4 bg-slate-900 text-white rounded-2xl shadow-xl border border-slate-800 flex items-center gap-3 animate-in slide-in-from-top-4 duration-200">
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
        onOpenNotifications={() => setIsNotificationDrawerOpen(currentUser.role !== 'PENGHUNI')}
      />

      {/* Main Workspace Area (Offset by md:pl-64 for the side navbar) */}
      <div className="md:pl-64 flex-1 flex flex-col min-h-screen min-w-0 w-full">
        {/* Sleek Top Header Bar */}
        <TopHeader
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onOpenNotifications={() => setIsNotificationDrawerOpen(currentUser.role !== 'PENGHUNI')}
          onOpenRoleSwitcher={() => setIsRoleSwitcherOpen(true)}
        />

        {/* Viewport Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 md:pb-8">
          {syncError && (
            <p className="glass-error mb-4" role="status">Sinkronisasi tertunda. {syncError}</p>
          )}
          <Suspense fallback={<p className="p-4 text-sm" role="status">Memuat tampilan…</p>}>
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
            {activeTab === 'damage' && <DamageReportsView key={reportLink?.roomNumber || 'damage'} />}
            {activeTab === 'facilities' && <FacilitiesView />}
            {activeTab === 'import' && <ImportDataView />}
            {activeTab === 'registered-users' && currentUser.role === 'ADMIN' && (
              <RegisteredUsersView />
            )}
            {activeTab === 'settings' && <SettingsView />}
          </Suspense>
        </main>

        {/* Quiet Footer */}
        <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-6 text-xs text-slate-500 dark:text-slate-400 mb-20 md:mb-0 transition-colors">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800 dark:text-white">Kost Isnina UIN Jakarta</span>
              <span>·</span>
              <span>Sistem Manajemen & Pelaporan Resmi</span>
            </div>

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
