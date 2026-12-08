'use client';

import { useState } from 'react';
import { Menu, Search, Bell, ChevronDown, LogOut, User, Info, CheckCheck } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import type { UserProfile } from '@/lib/types';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TopbarProps {
  onMenuClick: () => void;
  profile: UserProfile;
}

export function Topbar({ onMenuClick, profile }: TopbarProps) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(2);
  const [searchQuery, setSearchQuery] = useState('');
  const { logout, isPatient } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    if (isPatient) {
      router.push(`/recommendations`);
    } else {
      router.push(`/patients?q=${encodeURIComponent(query)}`);
    }
  };

  const initials = profile.name
    ? profile.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-card/80 px-4 backdrop-blur-md md:px-6">
      <button
        onClick={onMenuClick}
        aria-label="Open Navigation Menu"
        className="rounded-md p-2 text-muted-foreground hover:bg-accent lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="hidden flex-1 items-center md:flex">
        <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={isPatient ? "Search guidance & topics..." : "Search patients, IDs (Press Enter)..."}
            className="h-9 w-full rounded-lg border border-input bg-secondary/50 pl-9 pr-4 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </form>
      </div>

      <div className="ml-auto flex items-center gap-2 md:gap-4">
        <div className="relative">
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            aria-label="Notifications"
            className="relative rounded-lg p-2 text-muted-foreground hover:bg-accent"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-destructive" />
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-lg border border-border bg-card p-2 shadow-lg z-50">
              <div className="flex items-center justify-between px-3 py-2 border-b border-border">
                <p className="text-sm font-semibold text-foreground">Notifications</p>
                {unreadCount > 0 && (
                  <button
                    onClick={() => setUnreadCount(0)}
                    className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
                  >
                    <CheckCheck className="h-3 w-3" />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="space-y-1 py-1">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    setUnreadCount((c) => Math.max(0, c - 1));
                    router.push('/patients/PT-1005');
                  }}
                  className="w-full text-left rounded-md p-2.5 text-sm hover:bg-accent transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-foreground">New high-risk prediction</p>
                    <span className="rounded bg-destructive/10 px-1.5 py-0.5 text-[10px] font-semibold text-destructive">
                      High Risk
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">PT-1005 (Patricia Williams) flagged at 88%</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    setUnreadCount((c) => Math.max(0, c - 1));
                    router.push('/explainable-ai');
                  }}
                  className="w-full text-left rounded-md p-2.5 text-sm hover:bg-accent transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-foreground">XAI Models Ready</p>
                    <span className="rounded bg-success/10 px-1.5 py-0.5 text-[10px] font-semibold text-success">
                      Active
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">SHAP waterfall and LIME rules enabled</p>
                </button>
              </div>
            </div>
          )}
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2.5 rounded-lg p-1 pr-2 hover:bg-accent focus:outline-none">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden text-left sm:block">
                <p className="text-sm font-semibold leading-tight text-foreground">{profile.name}</p>
                <p className="text-xs text-muted-foreground">{profile.role || (profile.userType === 'patient' ? 'Patient' : 'Healthcare Professional')}</p>
              </div>
              <ChevronDown className="hidden h-4 w-4 text-muted-foreground sm:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{profile.name}</p>
                <p className="text-xs leading-none text-muted-foreground">{profile.email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push('/profile')} className="cursor-pointer">
              <User className="mr-2 h-4 w-4" />
              <span>Profile & Settings</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push('/about')} className="cursor-pointer">
              <Info className="mr-2 h-4 w-4" />
              <span>About Med7</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:text-destructive">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
