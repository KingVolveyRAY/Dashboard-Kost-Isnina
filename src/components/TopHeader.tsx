import React from 'react';
import {
  Bell,
  LogOut,
  Menu,
  Moon,
  Shield,
  Sun,
  UserCheck,
} from 'lucide-react';
import { useKost } from '../context/KostContext';

interface TopHeaderProps {
  onOpenMobileSidebar: () => void;
  onOpenNotifications: () => void;
  onOpenRoleSwitcher: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  onOpenMobileSidebar,
  onOpenNotifications,
  onOpenRoleSwitcher,
}) => {
  const { currentUser, activeTab, notificationLogs, logout, theme, toggleTheme } = useKost();

  const getPageTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard':
        return currentUser.role === 'PENGHUNI' ? 'Kamar Saya' : 'Ringkasan Okupansi';
      case 'rooms':
        return 'Kamar & Denah Interaktif';
      case 'residents':
        return 'Data & Penempatan Penghuni';
      case 'wifi':
        return 'Laporan & Status 11 Zona WiFi';
      case 'damage':
        return 'Laporan Kerusakan Sarana Prasarana';
      case 'facilities':
        return 'Fasilitas Bersama, Parkir & Token PLN';
      case 'import':
        return 'Impor Data Awal Kamar & Penghuni';
      case 'registered-users':
        return 'Manajemen Akun Terdaftar (Khusus Admin)';
      case 'settings':
        return 'Pengaturan WhatsApp & Email';
      default:
        return 'Dashboard Kost Isnina';
    }
  };

  return (
    <header className="glass-topbar sticky top-0 z-20 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-2xs h-16 transition-colors">
      <div className="px-3 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-2 overflow-hidden">
        {/* Left: Mobile Menu Toggle + Breadcrumbs */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            onClick={onOpenMobileSidebar}
            className="md:hidden p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl transition-colors h-9 w-9 sm:h-10 sm:w-10 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Buka Menu Samping"
          >
            <Menu className="w-5 h-5" />
          </button>

          <img
            src="/logo.jpg"
            alt="Kost Isnina"
            className="w-8 h-8 rounded-lg object-contain bg-white p-0.5 border border-slate-200 dark:border-slate-800 shadow-2xs shrink-0"
          />

          <div className="flex items-center gap-1.5 sm:gap-2 text-xs min-w-0">
            <span className="text-slate-400 dark:text-slate-500 hidden md:inline-block font-medium shrink-0">
              Kost Isnina
            </span>
            <span className="text-slate-300 dark:text-slate-600 hidden md:inline-block shrink-0">/</span>
            <h2 className="text-xs sm:text-sm md:text-base font-bold text-slate-900 dark:text-white tracking-tight truncate">
              {getPageTitle(activeTab)}
            </h2>
          </div>
        </div>

        {/* Right: Notifications, Dark Mode Toggle & Current User Role */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Dark Mode Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl transition-colors h-9 w-9 sm:h-10 sm:w-10 flex items-center justify-center cursor-pointer shrink-0"
            title={theme === 'dark' ? 'Ganti ke Mode Terang (Light Mode)' : 'Ganti ke Mode Gelap (Dark Mode)'}
            aria-label="Toggle Dark Mode"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-slate-600" />
            )}
          </button>

          {/* Notifications Button */}
          <button
            onClick={onOpenNotifications}
            className="relative p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl transition-colors h-9 w-9 sm:h-10 sm:w-10 flex items-center justify-center cursor-pointer shrink-0"
            title="Lihat Log Notifikasi & WhatsApp"
          >
            <Bell className="w-4 h-4" />
            {notificationLogs.length > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white dark:ring-slate-950" />
            )}
          </button>

          {/* Quick Role Profile Switcher */}
          <button
            onClick={onOpenRoleSwitcher}
            className="flex items-center gap-1.5 sm:gap-2 pl-2 sm:pl-2.5 pr-2.5 sm:pr-3 py-1 sm:py-1.5 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer shrink-0 max-w-[120px] sm:max-w-[170px]"
            title="Klik untuk Lihat Profil Saya"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <div className="text-left hidden md:block min-w-0 truncate">
              <span className="block truncate font-bold text-slate-900 dark:text-white">{currentUser.nama}</span>
              <span className="block text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                {currentUser.role}
              </span>
            </div>
            <span className="md:hidden font-bold text-xs truncate">
              {currentUser.role === 'PENGHUNI' ? `Km ${currentUser.kamar_nomor || '-'}` : currentUser.role}
            </span>
          </button>

          {/* Logout Button */}
          <button
            onClick={logout}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-slate-200 dark:border-slate-800 rounded-xl transition-colors h-9 sm:h-10 shrink-0 flex items-center justify-center gap-1.5 text-xs font-semibold cursor-pointer"
            title="Keluar ke Halaman Login"
          >
            <LogOut className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="hidden xl:inline text-[11px] text-slate-600 dark:text-slate-300">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
};

