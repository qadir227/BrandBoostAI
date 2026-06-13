'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { LogOut, Settings, User, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface UserMenuProps {
  fullName?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
}

function getInitials(name: string | null | undefined, email: string | null | undefined): string {
  if (name) {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }
  if (email) return email.slice(0, 2).toUpperCase();
  return 'AI';
}

export function UserMenu({ fullName, email, avatarUrl }: UserMenuProps) {
  const router = useRouter();
  const { toast } = useToast();
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(false);

  const initials = getInitials(fullName, email);
  const displayName = fullName || email?.split('@')[0] || 'User';

  async function handleSignOut() {
    setIsLoading(true);
    try {
      await supabase.auth.signOut();
      router.push('/login');
      router.refresh();
    } catch {
      toast({ title: 'Sign out failed', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          id="user-menu-btn"
          className="flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-all px-2 py-1 outline-none"
        >
          <Avatar className="w-8 h-8 border border-primary/20">
            {avatarUrl && <AvatarImage src={avatarUrl} alt={displayName} />}
            <AvatarFallback className="bg-primary text-white text-xs font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="hidden sm:block text-sm font-semibold text-foreground pr-1 max-w-[120px] truncate">
            {displayName}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 rounded-2xl shadow-xl">
        <DropdownMenuLabel className="font-normal px-3 py-3">
          <div className="flex flex-col gap-0.5">
            <p className="font-semibold text-sm truncate">{displayName}</p>
            <p className="text-xs text-muted-foreground truncate">{email}</p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem className="rounded-xl cursor-pointer gap-2">
            <User className="w-4 h-4" /> Profile
          </DropdownMenuItem>
          <DropdownMenuItem className="rounded-xl cursor-pointer gap-2">
            <Settings className="w-4 h-4" /> Settings
          </DropdownMenuItem>
          <DropdownMenuItem className="rounded-xl cursor-pointer gap-2 text-primary">
            <Sparkles className="w-4 h-4" /> Upgrade to Pro
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          id="sign-out-btn"
          className="rounded-xl cursor-pointer gap-2 text-destructive focus:text-destructive"
          onClick={handleSignOut}
          disabled={isLoading}
        >
          <LogOut className="w-4 h-4" />
          {isLoading ? 'Signing out...' : 'Sign Out'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
