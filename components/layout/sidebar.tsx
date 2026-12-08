'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Brain,
  Users,
  Lightbulb,
  User,
  Info,
  LogOut,
  Activity,
  Stethoscope,
  X,
  HeartPulse,
  ClipboardList,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/lib/types';

const doctorNav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/prediction', label: 'New Prediction', icon: Activity },
  { href: '/explainable-ai', label: 'Explainable AI', icon: Brain },
  { href: '/patients', label: 'Patient History', icon: Users },
  { href: '/recommendations', label: 'Recommendations', icon: ClipboardList },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/about', label: 'About Project', icon: Info },
];

const patientNav = [
  { href: '/patient-dashboard', label: 'My Dashboard', icon: LayoutDashboard },
  { href: '/prediction', label: 'Risk Assessment', icon: Activity },
  { href: '/explainable-ai', label: 'My AI Explanation', icon: Brain },
  { href: '/recommendations', label: 'Recommendations', icon: ClipboardList },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/about', label: 'About Project', icon: Info },
];

interface SidebarProps {
  onNavigate?: () => void;
  onLogout?: () => void;
  userType?: UserRole;
}

export function Sidebar({ onNavigate, onLogout, userType = 'doctor' }: SidebarProps) {
  const pathname = usePathname();
  const navItems = userType === 'patient' ? patientNav : doctorNav;

  return (
    <div className="flex h-full flex-col bg-card">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2.5 border-b border-border px-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
          {userType === 'patient' ? (
            <HeartPulse className="h-5 w-5 text-white" />
          ) : (
            <Stethoscope className="h-5 w-5 text-white" />
          )}
        </div>
        <div>
          <span className="text-lg font-bold tracking-tight text-foreground">Med7</span>
          <span className="ml-1 text-xs font-medium text-muted-foreground">XAI</span>
        </div>
        {onNavigate && (
          <button
            onClick={onNavigate}
            className="ml-auto rounded-md p-1.5 text-muted-foreground hover:bg-accent lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* User type badge */}
      <div className="px-4 pt-4">
        <div className={cn(
          'flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium',
          userType === 'patient' ? 'bg-success/10 text-success' : 'bg-primary/10 text-primary'
        )}>
          {userType === 'patient' ? (
            <>
              <HeartPulse className="h-3.5 w-3.5" />
              Patient Portal
            </>
          ) : (
            <>
              <Stethoscope className="h-3.5 w-3.5" />
              Doctor Portal
            </>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Footer Actions & Logout */}
      <div className="border-t border-border p-3 space-y-1">
        <Link
          href="/profile"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground hover:bg-accent transition-colors"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
            {userType === 'patient' ? 'PT' : 'DR'}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-xs font-semibold text-foreground">
              {userType === 'patient' ? 'Patient Portal' : 'Doctor CDSS'}
            </p>
            <p className="truncate text-[11px] text-muted-foreground">My Profile & Settings</p>
          </div>
        </Link>
        {onLogout && (
          <button
            onClick={() => {
              if (onNavigate) onNavigate();
              onLogout();
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
          >
            <LogOut className="h-4.5 w-4.5 shrink-0" />
            Log Out
          </button>
        )}
      </div>
    </div>
  );
}
