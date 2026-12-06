'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  FilePlus2,
  ClipboardCheck,
  Radar,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useOdrs } from '@/lib/odrs-context';

interface PortalShellProps {
  title: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/new-request', label: 'New Request', icon: FilePlus2 },
  { href: '/confirmation', label: 'Confirmation', icon: ClipboardCheck },
  { href: '/review', label: 'Request Review', icon: Radar },
];

export function PortalShell({
  title,
  maxWidthClass = 'max-w-[1160px]',
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, isAuthenticated, hydrated, logout } = useOdrs();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !isAuthenticated) {
      router.replace('/login');
    }
  }, [hydrated, isAuthenticated, router]);

  const handleSignOut = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen flex bg-surface-container-lowest">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-on-surface/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Persistent Maroon Glass Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 w-[260px] shrink-0 maroon-glass text-on-primary flex flex-col justify-between min-h-screen h-screen border-r border-on-primary/15 overflow-hidden transition-transform duration-200 ease-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="absolute inset-0 overflow-hidden z-0 pointer-events-none select-none">
          <Image
            src="/images/pup_5d78a928.jpg"
            alt="PUP Pylon background"
            fill
            sizes="260px"
            referrerPolicy="no-referrer"
            className="object-cover object-center opacity-10"
          />
        </div>

        <div className="relative z-10 flex flex-col gap-space-lg">
          {/* Brand */}
          <div className="p-space-lg flex items-center justify-between gap-space-sm border-b border-on-primary/15">
            <Link href="/" className="flex items-center gap-space-sm min-w-0">
              <Image
                src="/images/pup_694df2df.png"
                alt="PUP ODRS Logo"
                width={80}
                height={80}
                referrerPolicy="no-referrer"
                className="w-20 h-20 shrink-0 object-contain"
              />
              <div className="min-w-0">
                <p className="font-label text-label-sm uppercase tracking-wider text-tertiary-fixed whitespace-nowrap">
                  PUP Manila
                </p>
                <p className="font-headline text-headline-sm text-on-primary leading-tight whitespace-nowrap">
                  ODRS Portal
                </p>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-md text-on-primary/80 hover:bg-[#6B0000] cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav aria-label="Primary" className="flex flex-col gap-space-xs px-space-md">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`w-full flex items-center gap-space-sm px-space-md h-11 rounded-md text-left transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#660000] border border-tertiary-fixed/40 text-on-primary'
                      : 'text-on-primary/85 hover:bg-[#6B0000] hover:text-on-primary border border-transparent'
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? 'text-tertiary-fixed' : 'text-on-primary/85'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-lg whitespace-nowrap">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Profile Footer */}
        <div className="relative z-10 p-space-md border-t border-on-primary/15 flex flex-col gap-space-sm">
          <div className="p-space-sm rounded-md bg-[#6B0000] flex items-center gap-space-sm">
            <Image
              src="/images/pup_300a1989.png"
              alt={`${currentUser.fullName} profile photo`}
              width={36}
              height={36}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover shrink-0"
            />
            <div className="min-w-0">
              <p className="font-label text-label-md text-on-primary truncate">
                {currentUser.fullName}
              </p>
              <p className="font-body text-body-sm text-on-primary/75 tabular-nums truncate">
                {currentUser.studentNumber}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center justify-center gap-space-xs h-9 rounded-md text-on-primary/80 hover:bg-[#6B0000] hover:text-on-primary transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-label text-label-md">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        <header className="sticky top-0 z-20 bg-surface-container-lowest border-b border-outline-variant/50 px-space-md lg:px-space-xl h-16 flex items-center justify-between gap-space-md">
          <div className="flex items-center gap-space-sm min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-md text-on-surface hover:bg-surface-container-low cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-headline text-headline-sm text-on-surface truncate">
              {title}
            </h1>
          </div>
          <div className="flex items-center gap-space-sm shrink-0">
            <span className="hidden sm:inline font-body text-body-sm text-on-surface-variant whitespace-nowrap">
              {currentUser.campus}
            </span>
          </div>
        </header>

        <motion.main
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={`flex-1 px-space-md py-space-lg lg:p-space-xl ${maxWidthClass} w-full mx-auto flex flex-col gap-space-lg relative z-10`}
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
