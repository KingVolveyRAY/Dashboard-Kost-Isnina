import React, { useState } from 'react';
import {
  Bell,
  CheckCircle,
  FileSpreadsheet,
  Home,
  Layers,
  MessageSquare,
  Moon,
  PenTool,
  Settings,
  Shield,
  Sun,
  UserCheck,
  Users,
  Wifi,
  Wrench,
} from 'lucide-react';
import { useKost } from '../context/KostContext';

interface NavbarProps {
  onOpenNotifications: () => void;
  onOpenRoleSwitcher: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenNotifications, onOpenRoleSwitcher }) => {
  const { currentUser, activeTab, setActiveTab, wifiReports, damageReports, notificationLogs } = useKost();

  const isOwnerOrAdmin = currentUser.role === 'PEMILIK' || currentUser.role === 'ADMIN';

  // Count active open alerts
  const openWifiCount = wifiReports.filter((r) => ['BARU', 'DITERIMA', 'DIPROSES'].includes(r.status)).length;
  const openDamageCount = damageReports.filter((r) => ['BARU', 'DITERIMA', 'DIJADWALKAN', 'DIPROSES'].includes(r.status)).length;
  const totalOpenAlerts = openWifiCount + openDamageCount;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Zone 1: Single text element wordmark */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('dashboard')}
              className="text-left group cursor-pointer focus-visible:outline-hidden"
            >
              <span className="text-xl font-bold tracking-tight text-slate-900 group-hover:text-emerald-700 transition-colors">
                Kost Isnina
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs font-medium text-slate-500">
                UIN Jakarta
              </span>
            </button>
          </div>

          {/* Zone 2: Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
            {isOwnerOrAdmin ? (
              <>
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    activeTab === 'dashboard'
                      ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Ringkasan
                </button>
                <button
                  onClick={() => setActiveTab('rooms')}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    activeTab === 'rooms'
                      ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Kamar & Denah
                </button>
                <button
                  onClick={() => setActiveTab('residents')}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    activeTab === 'residents'
                      ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Penghuni
                </button>
                <button
                  onClick={() => setActiveTab('wifi')}
                  className={`relative whitespace-nowrap transition-colors py-1 ${
                    activeTab === 'wifi'
                      ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Laporan WiFi
                  {openWifiCount > 0 && (
                    <span className="ml-1.5 inline-flex items-center justify-center px-1.5 py-0.2 text-[10px] font-bold leading-none text-amber-800 bg-amber-100 rounded-full">
                      {openWifiCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('damage')}
                  className={`relative whitespace-nowrap transition-colors py-1 ${
                    activeTab === 'damage'
                      ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Kerusakan
                  {openDamageCount > 0 && (
                    <span className="ml-1.5 inline-flex items-center justify-center px-1.5 py-0.2 text-[10px] font-bold leading-none text-rose-800 bg-rose-100 rounded-full">
                      {openDamageCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('facilities')}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    activeTab === 'facilities'
                      ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Fasilitas & Parkir
                </button>
                <button
                  onClick={() => setActiveTab('import')}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    activeTab === 'import'
                      ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Impor Data
                </button>
                <button
                  onClick={() => setActiveTab('settings')}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    activeTab === 'settings'
                      ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Pengaturan
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    activeTab === 'dashboard'
                      ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Kamar Saya
                </button>
                <button
                  onClick={() => setActiveTab('wifi')}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    activeTab === 'wifi'
                      ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Lapor WiFi
                </button>
                <button
                  onClick={() => setActiveTab('damage')}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    activeTab === 'damage'
                      ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Lapor Kerusakan
                </button>
                <button
                  onClick={() => setActiveTab('facilities')}
                  className={`whitespace-nowrap transition-colors py-1 ${
                    activeTab === 'facilities'
                      ? 'text-emerald-700 font-semibold border-b-2 border-emerald-600'
                      : 'hover:text-slate-900'
                  }`}
                >
                  Fasilitas & Token
                </button>
              </>
            )}
          </nav>

          {/* Zone 3: Actions & Role Badge */}
          <div className="flex items-center gap-3">
            {/* Notifications Button */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors focus-visible:outline-hidden min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Lihat Notifikasi"
            >
              <Bell className="w-5 h-5" />
              {notificationLogs.length > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-600 rounded-full ring-2 ring-white" />
              )}
            </button>

            {/* Role Profile Switcher Pill/Button */}
            <button
              onClick={onOpenRoleSwitcher}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg text-xs font-medium text-slate-800 transition-colors focus-visible:outline-hidden cursor-pointer"
              title="Lihat Profil Saya"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <div className="text-left hidden sm:block max-w-[130px] truncate">
                <span className="font-semibold block truncate leading-tight">{currentUser.nama}</span>
                <span className="text-[10px] text-slate-500 block uppercase tracking-wider">
                  {currentUser.role} {currentUser.kamar_nomor ? `· Km ${currentUser.kamar_nomor}` : ''}
                </span>
              </div>
              <span className="sm:hidden font-semibold">{currentUser.role === 'PENGHUNI' ? `Km ${currentUser.kamar_nomor}` : currentUser.role}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export const MobileBottomNav: React.FC = () => {
  const { currentUser, activeTab, setActiveTab, wifiReports, damageReports } = useKost();
  const isOwnerOrAdmin = currentUser.role === 'PEMILIK' || currentUser.role === 'ADMIN';

  const openWifiCount = wifiReports.filter((r) => ['BARU', 'DITERIMA', 'DIPROSES'].includes(r.status)).length;
  const openDamageCount = damageReports.filter((r) => ['BARU', 'DITERIMA', 'DIJADWALKAN', 'DIPROSES'].includes(r.status)).length;

  if (isOwnerOrAdmin) {
    return (
      <div className="glass-topbar md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-xl transition-colors select-none touch-manipulation pb-safe">
        <div className="grid grid-cols-5 items-center h-16 px-1 text-center">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center justify-center py-1 min-h-[48px] active:scale-95 transition-all cursor-pointer ${
              activeTab === 'dashboard' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Home className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">Ringkasan</span>
          </button>

          <button
            onClick={() => setActiveTab('rooms')}
            className={`flex flex-col items-center justify-center py-1 min-h-[48px] active:scale-95 transition-all cursor-pointer ${
              activeTab === 'rooms' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">Kamar</span>
          </button>

          <button
            onClick={() => setActiveTab('residents')}
            className={`flex flex-col items-center justify-center py-1 min-h-[48px] active:scale-95 transition-all cursor-pointer ${
              activeTab === 'residents' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">Penghuni</span>
          </button>

          <button
            onClick={() => setActiveTab('wifi')}
            className={`relative flex flex-col items-center justify-center py-1 min-h-[48px] active:scale-95 transition-all cursor-pointer ${
              activeTab === 'wifi' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Wifi className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">WiFi</span>
            {openWifiCount > 0 && (
              <span className="absolute top-1.5 right-4 w-2 h-2 bg-amber-500 rounded-full animate-ping" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('damage')}
            className={`relative flex flex-col items-center justify-center py-1 min-h-[48px] active:scale-95 transition-all cursor-pointer ${
              activeTab === 'damage' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Wrench className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">Kerusakan</span>
            {openDamageCount > 0 && (
              <span className="absolute top-1.5 right-3 w-2 h-2 bg-rose-500 rounded-full animate-ping" />
            )}
          </button>
        </div>
      </div>
    );
  }

  // Resident Bottom Navigation (Optimized for Android Thumb Reach)
  return (
    <div className="glass-topbar md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-xl transition-colors select-none touch-manipulation pb-safe">
      <div className="grid grid-cols-4 items-center h-16 px-2 text-center">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center py-1 min-h-[48px] active:scale-95 transition-all cursor-pointer ${
            activeTab === 'dashboard' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span className="text-[11px]">Kamar Saya</span>
        </button>

        <button
          onClick={() => setActiveTab('wifi')}
          className={`flex flex-col items-center justify-center py-1 min-h-[48px] active:scale-95 transition-all cursor-pointer ${
            activeTab === 'wifi' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Wifi className="w-5 h-5 mb-0.5" />
          <span className="text-[11px]">Lapor WiFi</span>
        </button>

        <button
          onClick={() => setActiveTab('damage')}
          className={`flex flex-col items-center justify-center py-1 min-h-[48px] active:scale-95 transition-all cursor-pointer ${
            activeTab === 'damage' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Wrench className="w-5 h-5 mb-0.5" />
          <span className="text-[11px]">Kerusakan</span>
        </button>

        <button
          onClick={() => setActiveTab('facilities')}
          className={`flex flex-col items-center justify-center py-1 min-h-[48px] active:scale-95 transition-all cursor-pointer ${
            activeTab === 'facilities' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <MessageSquare className="w-5 h-5 mb-0.5" />
          <span className="text-[11px]">Fasilitas</span>
        </button>
      </div>
    </div>
  );
};
