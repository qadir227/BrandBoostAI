'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Palette, 
  PlusCircle, 
  Library, 
  Sparkles, 
  ChevronRight,
  Menu,
  X,
  Link2
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { UserMenu } from '@/components/auth/user-menu';

interface DashboardShellProps {
  children: React.ReactNode;
  userFullName?: string | null;
  userEmail?: string | null;
  userAvatarUrl?: string | null;
}

export function DashboardShell({ children, userFullName, userEmail, userAvatarUrl }: DashboardShellProps) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Brand DNA', href: '/brand', icon: Palette },
    { name: 'Create Post', href: '/create', icon: PlusCircle },
    { name: 'Content Library', href: '/library', icon: Library },
    { name: 'Integration', href: '/integration', icon: Link2 },
  ];

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-72 border-r bg-white sticky top-0 h-screen">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Sparkles className="text-white w-6 h-6" />
          </div>
          <span className="font-headline font-bold text-xl tracking-tight text-primary">BrandBoost AI</span>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group",
                  isActive 
                    ? "bg-primary text-white shadow-md shadow-primary/20" 
                    : "text-muted-foreground hover:bg-primary/5 hover:text-primary"
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className={cn("w-5 h-5", isActive ? "text-white" : "group-hover:text-primary")} />
                  <span className="font-medium">{item.name}</span>
                </div>
                {isActive && <ChevronRight className="w-4 h-4 text-white/70" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-6 border-t mt-auto">
          <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-4 space-y-3 border border-primary/10">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Pro Plan</p>
            <p className="text-sm text-muted-foreground">Unlock multi-platform auto-posting.</p>
            <Button variant="link" className="p-0 h-auto text-primary font-bold text-sm">Upgrade now</Button>
          </div>
        </div>
      </aside>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 lg:hidden" onClick={() => setIsMobileMenuOpen(false)}>
          <aside className="fixed left-0 top-0 bottom-0 w-72 bg-white flex flex-col p-6 space-y-8" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="text-primary w-6 h-6" />
                <span className="font-headline font-bold text-lg tracking-tight text-primary">BrandBoost AI</span>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(false)}>
                <X className="w-6 h-6" />
              </Button>
            </div>
            <nav className="space-y-4">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl font-medium",
                      isActive ? "bg-primary text-white" : "text-muted-foreground"
                    )}
                  >
                    <Icon className="w-5 h-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="h-20 border-b bg-white/50 backdrop-blur-md px-6 lg:px-10 flex items-center justify-between sticky top-0 z-30">
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setIsMobileMenuOpen(true)}>
            <Menu className="w-6 h-6" />
          </Button>
          <div className="flex-1 lg:flex-none">
            <h1 className="text-xl font-headline font-bold hidden md:block">
              {navItems.find(i => i.href === pathname)?.name || 'BrandBoost'}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-accent/10 rounded-full border border-accent/20">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              <span className="text-xs font-semibold text-accent uppercase">Agent Active</span>
            </div>
            <UserMenu
              fullName={userFullName}
              email={userEmail}
              avatarUrl={userAvatarUrl}
            />
          </div>
        </header>

        {/* Dynamic Page Content */}
        <div className="p-6 lg:p-10 flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}
