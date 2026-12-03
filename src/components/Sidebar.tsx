import React from 'react';
import {
  Bell,
  Car,
  FileSpreadsheet,
  Home,
  Layers,
  LogOut,
  MessageSquare,
  Moon,
  Settings,
  Shield,
  Sparkles,
  Sun,
  User,
  UserCheck,
  Users,
  Wifi,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import { useKost } from '../context/KostContext';

interface SidebarProps {
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenRoleSwitcher: () => void;
  onOpenNotifications: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpenMobile,
  onCloseMobile,
  onOpenRoleSwitcher,
  onOpenNotifications,
}) => {
  const {
    currentUser,
    activeTab,
    setActiveTab,
    wifiReports,
    damageReports,
    notificationLogs,
    logout,
    theme,
    toggleTheme,
  } = useKost();

  const isOwnerOrAdmin = currentUser.role === 'PEMILIK' || currentUser.role === 'ADMIN';

  // Count active open alerts
  const openWifiCount = wifiReports.filter((r) => ['BARU', 'DITERIMA', 'DIPROSES'].includes(r.status)).length;
  const openDamageCount = damageReports.filter((r) => ['BARU', 'DITERIMA', 'DIJADWALKAN', 'DIPROSES'].includes(r.status)).length;

  const handleNavClick = (tab: string) => {
    setActiveTab(tab);
    onCloseMobile();
  };

  const isAdmin = currentUser.role === 'ADMIN';

  const navItems = isOwnerOrAdmin
    ? [
        { id: 'dashboard', label: 'Ringkasan', icon: Home, count: null, countColor: '' },
        { id: 'rooms', label: 'Kamar & Denah', icon: Layers, count: null, countColor: '' },
        { id: 'residents', label: 'Data Penghuni', icon: Users, count: null, countColor: '' },
        ...(isAdmin
          ? [
              {
                id: 'registered-users',
                label: 'Akun Terdaftar',
                icon: UserCheck,
                count: null,
                countColor: '',
              },
            ]
          : []),
        {
          id: 'wifi',
          label: 'Laporan WiFi',
          icon: Wifi,
          count: openWifiCount,
          countColor: 'bg-amber-100 text-amber-800',
        },
        {
          id: 'damage',
          label: 'Kerusakan Fasilitas',
          icon: Wrench,
          count: openDamageCount,
          countColor: 'bg-rose-100 text-rose-800',
        },
        { id: 'facilities', label: 'Fasilitas & Parkir', icon: Car, count: null, countColor: '' },
        { id: 'import', label: 'Impor Data Awal', icon: FileSpreadsheet, count: null, countColor: '' },
        { id: 'settings', label: 'Pengaturan & WA', icon: Settings, count: null, countColor: '' },
      ]
    : [
        { id: 'dashboard', label: 'Kamar Saya', icon: Home, count: null, countColor: '' },
        {
          id: 'wifi',
          label: 'Lapor Gangguan WiFi',
          icon: Wifi,
          count: openWifiCount > 0 ? openWifiCount : null,
          countColor: 'bg-amber-100 text-amber-800',
        },
        {
          id: 'damage',
          label: 'Lapor Kerusakan',
          icon: Wrench,
          count: openDamageCount > 0 ? openDamageCount : null,
          countColor: 'bg-rose-100 text-rose-800',
        },
        { id: 'facilities', label: 'Fasilitas & Token PLN', icon: Zap, count: null, countColor: '' },
      ];

  const sidebarContent = (
    <div className="glass-sidebar flex flex-col h-full bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 border-r border-slate-200 dark:border-slate-800 transition-colors overflow-hidden">
      {/* Brand Header & Quick Badge (Fixed Top) */}
      <div className="shrink-0">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div
            onClick={() => handleNavClick('dashboard')}
            className="cursor-pointer group flex items-center gap-3"
          >
            <img
              src="/logo.jpg"
              alt="Kost Isnina Logo"
              className="w-10 h-10 rounded-xl object-contain bg-white p-0.5 shadow-md shadow-emerald-950/20 border border-slate-200 dark:border-slate-800 group-hover:scale-105 transition-transform shrink-0"
            />
            <div>
              <span className="font-bold text-base text-slate-900 dark:text-white tracking-tight block leading-tight group-hover:text-emerald-500 transition-colors">
                Kost Isnina
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 block">
                UIN Jakarta · Ciputat
              </span>
            </div>
          </div>

          {/* Close button on mobile */}
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Property Quick Badge */}
        <div className="px-5 py-2.5 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-slate-700 dark:text-slate-300">58 Kamar Total</span>
          <span className="text-slate-400 dark:text-slate-600">·</span>
          <span>11 Zona WiFi</span>
          <span className="text-slate-400 dark:text-slate-600">·</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Aktif</span>
        </div>
      </div>

      {/* Navigation Links (Scrollable Flex-1) */}
      <div className="flex-1 overflow-y-auto min-h-0 p-3 space-y-1 overscroll-contain">
        <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          {isOwnerOrAdmin ? 'Menu Pengelola' : 'Menu Penghuni'}
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-950/30'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'
                  }`}
                />
                <span>{item.label}</span>
              </div>

              {item.count !== null && item.count > 0 && (
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isActive ? 'bg-white/20 text-white' : item.countColor
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* User Profile & Demo Switcher Footer (Shrink-0) */}
      <div className="shrink-0 p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 space-y-2.5">
        {/* User Card */}
        <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div className="flex items-center justify-between mb-1.5">
            <span
              className={`text-[10px] font-bold px-1.5 py-0.2 rounded uppercase ${
                currentUser.role === 'PEMILIK'
                  ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300 border dark:border-purple-800/50'
                  : currentUser.role === 'ADMIN'
                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border dark:border-blue-800/50'
                  : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border dark:border-emerald-800/50'
              }`}
            >
              {currentUser.role}
            </span>
            {currentUser.kamar_nomor && (
              <span className="font-mono text-[10px] font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 px-1.5 py-0.2 rounded border dark:border-slate-800">
                Km {currentUser.kamar_nomor}
              </span>
            )}
          </div>

          <p className="font-bold text-xs text-slate-900 dark:text-white truncate">{currentUser.nama}</p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">{currentUser.email}</p>

          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            <button
              onClick={onOpenRoleSwitcher}
              className="py-1.5 px-2 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-transparent dark:border-slate-800 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
              title="Lihat Profil Saya"
            >
              <User className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Profil Saya</span>
            </button>
            <button
              onClick={logout}
              className="py-1.5 px-2 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-900/50 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
              title="Keluar ke Halaman Login"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
              <span>Keluar</span>
            </button>
          </div>

          {/* Theme Toggle Button in Sidebar */}
          <button
            onClick={toggleTheme}
            className="w-full mt-2 py-1.5 px-2.5 bg-slate-100 dark:bg-slate-900/90 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg text-[11px] font-semibold flex items-center justify-between text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
            title="Ganti Mode Tampilan (Dark/Light Mode)"
          >
            <div className="flex items-center gap-2">
              {theme === 'dark' ? (
                <Moon className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-500" />
              )}
              <span>{theme === 'dark' ? 'Mode Gelap' : 'Mode Terang'}</span>
            </div>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-mono font-bold">
              {theme === 'dark' ? 'DARK' : 'LIGHT'}
            </span>
          </button>
        </div>

        {/* Notifications & WhatsApp quick link */}
        <div className="flex items-center justify-between text-xs px-1">
          <button
            onClick={onOpenNotifications}
            className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Notifikasi WA</span>
            {notificationLogs.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
            )}
          </button>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">v1.5 PRD</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar (w-64) */}
      <aside className="hidden md:block fixed inset-y-0 left-0 w-64 z-30 shadow-xs">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Slide-in) */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden animate-in fade-in duration-200">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl z-50">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
