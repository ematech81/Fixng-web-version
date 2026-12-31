'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { getInitials } from '@/lib/utils';
import api from '@/lib/api';
import MobileMenu from '@/components/layout/MobileMenu';

// Brand gradient for the top header; white icons/text sit on it
// Darker gold than the banner's #FFD700 so it stays readable on the light sidebar
const GOLD = '#B8860B';
const HEADER_BG = 'linear-gradient(135deg,#1E3A8A 0%,#2563EB 55%,#4F46E5 100%)';

// "Home" always opens the public home page (where every visitor first lands); "Dashboard" is the artisan's own page.
const sidebarNav = [
  { href: '/',                      icon: 'home',              label: 'Home'      },
  { href: '/artisan/dashboard',     icon: 'dashboard',         label: 'Dashboard' },
  { href: '/artisan/jobs',          icon: 'work_history',      label: 'My Jobs'   },
  { href: '/artisan/messages',      icon: 'chat_bubble',       label: 'Messages'  },
  { href: '/artisan/reviews',       icon: 'star',              label: 'My Reviews'},
  { href: '/artisan/notifications', icon: 'notifications',     label: 'Alerts'    },
  { href: '/artisan/upgrade',       icon: 'workspace_premium', label: 'Go Pro'    },
];

const mobileNav = [
  { href: '/',                  icon: 'home',        label: 'Home'      },
  { href: '/artisan/dashboard', icon: 'dashboard',   label: 'Dashboard' },
  { href: '/artisan/jobs',      icon: 'work',        label: 'Jobs'      },
  { href: '/artisan/messages',  icon: 'chat_bubble', label: 'Chat'      },
  { href: '/artisan/profile',   icon: 'person',      label: 'Profile'   },
];

export default function ArtisanLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, artisanProfile, logout } = useAuth();

  const [collapsed,    setCollapsed]    = useState(false);
  const [unreadNotifs, setUnreadNotifs] = useState(0);

  useEffect(() => {
    try {
      if (localStorage.getItem('artisan-sidebar-collapsed') === 'true') setCollapsed(true);
    } catch { /* private browsing */ }
  }, []);

  useEffect(() => {
    api.get('/api/notifications/unread-count')
      .then((r) => setUnreadNotifs(r.data.count ?? r.data.unreadCount ?? 0))
      .catch(() => {});
  }, [pathname]);

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    try { localStorage.setItem('artisan-sidebar-collapsed', String(next)); } catch { /* */ }
  };

  const profilePhoto = (artisanProfile as { profilePhoto?: string } | null)?.profilePhoto ?? null;
  const isPro        = (artisanProfile as { isPro?: boolean } | null)?.isPro ?? false;
  const sideW        = collapsed ? 'w-16' : 'w-64';
  const mainML       = collapsed ? 'md:ml-16' : 'md:ml-64';
  // On phones the bottom tab bar appears on the dashboard only; everywhere else the header menu is used
  const showBottomNav = pathname === '/artisan/dashboard';

  return (
    <div className="min-h-screen bg-surface">

      {/* ── Top header ─────────────────────────────────────────────── */}
      <header
        className="fixed top-0 w-full z-50 flex justify-between items-center px-4 md:px-6 h-16 shadow-md"
        style={{ background: HEADER_BG }}
      >
        <div className="flex items-center gap-6">
          <Link href="/" className="text-[20px] font-extrabold text-white flex items-center gap-1">
            {collapsed ? 'F' : 'FixNG'}
            {!collapsed && isPro && (
              <span className="text-[10px] font-black bg-secondary text-on-secondary px-1.5 py-0.5 rounded-full ml-1">PRO</span>
            )}
          </Link>
          {!collapsed && (
            <nav className="hidden md:flex items-center gap-6">
              {[
                { href: '/artisan/dashboard', label: 'Dashboard' },
                { href: '/artisan/jobs',      label: 'My Jobs'   },
              ].map(({ href, label }) => (
                <Link key={href} href={href}
                  className={`text-[14px] font-medium pb-1 transition-colors ${pathname === href || pathname.startsWith(href + '/') ? 'text-white border-b-2 border-white' : 'text-white/75 hover:text-white'}`}>
                  {label}
                </Link>
              ))}
            </nav>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Link href="/artisan/notifications" className="relative p-2" onClick={() => setUnreadNotifs(0)}>
            <span className="material-symbols-outlined text-white/90 hover:text-white transition-colors">notifications</span>
            {unreadNotifs > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 bg-error text-white text-[9px] font-black rounded-full flex items-center justify-center px-0.5 leading-none">
                {unreadNotifs > 99 ? '99+' : unreadNotifs}
              </span>
            )}
          </Link>
          <Link href="/artisan/profile">
            {/* `relative` confines the fill-sized photo to this circle (without it the photo stretched across the whole fixed header) */}
            <div className="relative w-10 h-10 rounded-full bg-primary-container flex items-center justify-center border-2 border-white/80 overflow-hidden shadow-sm">
              {profilePhoto ? (
                <Image src={profilePhoto} alt={user?.name ?? ''} fill className="object-cover" sizes="40px" />
              ) : (
                <span className="text-[14px] font-black text-primary">{getInitials(user?.name ?? 'A')}</span>
              )}
            </div>
          </Link>
          <MobileMenu variant="artisan" tone="light" />
        </div>
      </header>

      <div className="flex min-h-screen pt-16">

        {/* ── Sidebar ──────────────────────────────────────────────── */}
        <aside className={`hidden md:flex flex-col ${sideW} fixed left-0 top-16 bottom-0 bg-surface-container-low border-r border-outline-variant/30 transition-all duration-200 z-40 overflow-hidden`}>

          {/* Collapse toggle */}
          <button
            onClick={toggleCollapse}
            className="flex flex-shrink-0 items-center justify-center h-10 mt-3 mx-2 rounded-xl text-on-surface-variant hover:bg-surface-container hover:text-primary transition-all"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
              {collapsed ? 'chevron_right' : 'chevron_left'}
            </span>
          </button>

          <nav className="flex flex-col gap-1 flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-2 py-4 [scrollbar-width:thin]">
            {sidebarNav.map(({ href, icon, label }) => {
              const active = pathname === href || pathname.startsWith(href + '/');
              return (
                <Link key={href} href={href}
                  title={collapsed ? label : undefined}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${collapsed ? 'justify-center' : ''} ${
                    href === '/artisan/upgrade'
                      ? `font-extrabold hover:bg-surface-container ${active ? 'bg-primary-container' : ''}`
                      : active
                        ? 'bg-primary-container text-on-primary-container font-semibold'
                        : 'text-on-surface-variant hover:bg-surface-container hover:text-primary'
                  }`}
                  style={href === '/artisan/upgrade' ? { color: GOLD } : undefined}
                >
                  <span className="material-symbols-outlined flex-shrink-0" style={active || href === '/artisan/upgrade' ? { fontVariationSettings: "'FILL' 1" } : undefined}>
                    {icon}
                  </span>
                  {!collapsed && <span className="text-[14px] truncate">{label}</span>}
                </Link>
              );
            })}
          </nav>

          <div className="px-2 pb-4 pt-1 flex flex-col gap-1 flex-shrink-0 border-t border-outline-variant/20">
            {/* Find Artisans — lets an artisan use the platform as a customer */}
            <Link href="/customer/dashboard"
              title={collapsed ? 'Find Artisans' : undefined}
              className={`flex items-center gap-3 p-3 bg-primary text-on-primary rounded-xl hover:brightness-110 transition-all ${collapsed ? 'justify-center' : ''}`}
            >
              <span className="material-symbols-outlined flex-shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>search</span>
              {!collapsed && <span className="text-[14px] font-bold">Find Artisans</span>}
            </Link>
            <Link href="/artisan/profile"
              title={collapsed ? 'Profile' : undefined}
              className={`flex items-center gap-3 p-3 text-on-surface-variant hover:bg-surface-container hover:text-primary rounded-xl transition-all ${collapsed ? 'justify-center' : ''}`}
            >
              <span className="material-symbols-outlined flex-shrink-0">manage_accounts</span>
              {!collapsed && <span className="text-[14px]">Profile</span>}
            </Link>
            <Link href="/artisan/settings"
              title={collapsed ? 'Settings' : undefined}
              className={`flex items-center gap-3 p-3 text-on-surface-variant hover:bg-surface-container hover:text-primary rounded-xl transition-all ${collapsed ? 'justify-center' : ''}`}
            >
              <span className="material-symbols-outlined flex-shrink-0">settings</span>
              {!collapsed && <span className="text-[14px]">Settings</span>}
            </Link>
            <button onClick={logout}
              title={collapsed ? 'Logout' : undefined}
              className={`flex items-center gap-3 p-3 text-error hover:bg-error-container rounded-xl transition-all w-full text-left ${collapsed ? 'justify-center' : ''}`}
            >
              <span className="material-symbols-outlined flex-shrink-0">logout</span>
              {!collapsed && <span className="text-[14px]">Logout</span>}
            </button>
          </div>
        </aside>

        {/* ── Main ─────────────────────────────────────────────────── */}
        <main className={`flex-1 ${mainML} w-full bg-surface ${showBottomNav ? 'pb-20' : ''} md:pb-0 transition-all duration-200`}>
          {children}
        </main>
      </div>

      {/* ── Mobile bottom nav ────────────────────────────────────────── */}
      {showBottomNav && (
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-outline-variant/30 flex items-center justify-around z-50 px-2">
        {mobileNav.map(({ href, icon, label }) => {
          const active = pathname === href || (href !== '/' && href !== '/artisan/dashboard' && pathname.startsWith(href));
          return (
            <Link key={href} href={href}
              className={`flex flex-col items-center gap-0.5 transition-colors ${active ? 'text-primary' : 'text-on-surface-variant'}`}
            >
              <span className="material-symbols-outlined" style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}>{icon}</span>
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}
      </nav>
      )}
    </div>
  );
}
