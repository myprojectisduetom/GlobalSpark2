'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useProvider } from '@/context/ProviderContext';
import { ThemeToggle } from './ThemeToggle';
import { 
  Zap, Cpu, Activity, Sparkles, Brain, Globe, Settings, ChevronDown, Check, GraduationCap 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { ProviderId } from '@/types/provider';

const PROVIDER_ICONS: Record<string, any> = {
  Zap, Cpu, Activity, Sparkles, Brain, Globe, Settings
};

export function Navbar() {
  const pathname = usePathname();
  const { providers, activeProviderId, activeProvider, setActiveProviderId } = useProvider();

  const navItems = [
    { label: 'Dashboard', href: '/' },
    { label: 'Live Demo', href: '/demo' },
    { label: 'Settings', href: '/settings' },
    { label: 'History', href: '/history' }
  ];

  const ActiveIcon = PROVIDER_ICONS[activeProvider.icon] || Settings;

  return (
    <header className="sticky top-0 z-50 w-full glass border-b border-glass">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-accent-blue via-accent-cyan to-accent-violet bg-clip-text text-transparent dark:text-gradient">
              LogiQuote AI
            </span>
          </Link>
          
          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative px-4 py-2 text-sm font-medium transition-colors hover:text-text-primary rounded-md",
                    isActive 
                      ? "text-accent-primary bg-accent-primary/10 dark:bg-accent-blue/10" 
                      : "text-text-secondary"
                  )}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-primary dark:bg-accent-blue" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-3">
          {/* LogiSPARK evaluation badge */}
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-softlink-blue/10 border border-softlink-blue/20 dark:bg-accent-blue/10 dark:border-accent-blue/20 text-xs font-semibold text-softlink-blue dark:text-accent-cyan">
            <GraduationCap className="h-4 w-4" />
            <span>Built for LogiSPARK</span>
          </div>

          {/* Quick LLM Provider Switcher Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                size="sm" 
                className="h-10 gap-2 px-3 glass glass-border glass-hover text-text-primary border-glass"
              >
                <ActiveIcon className="h-4 w-4" style={{ color: activeProvider.color }} />
                <span className="hidden sm:inline font-medium text-xs">
                  {activeProvider.name} ({activeProvider.model || 'Select Model'})
                </span>
                <ChevronDown className="h-3 w-3 text-text-secondary" />
              </Button>
            </DropdownMenuTrigger>
            
            <DropdownMenuContent align="end" className="w-64 glass border-glass text-text-primary">
              <div className="px-2 py-1.5 text-xs font-semibold text-text-secondary">
                Switch AI Provider
              </div>
              <DropdownMenuSeparator className="bg-glass" />
              
              {providers.map((p) => {
                const Icon = PROVIDER_ICONS[p.icon] || Settings;
                const isSelected = p.id === activeProviderId;
                
                return (
                  <DropdownMenuItem
                    key={p.id}
                    onClick={() => setActiveProviderId(p.id as ProviderId)}
                    className={cn(
                      "flex items-center justify-between px-3 py-2 cursor-pointer transition-colors focus:bg-glass",
                      isSelected && "bg-glass"
                    )}
                  >
                    <div className="flex items-center gap-2.5 overflow-hidden">
                      <Icon className="h-4 w-4 shrink-0" style={{ color: p.color }} />
                      <div className="flex flex-col overflow-hidden text-left">
                        <span className="text-sm font-medium leading-none">{p.name}</span>
                        <span className="text-xs text-text-secondary truncate mt-0.5">{p.model || 'No model configured'}</span>
                      </div>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-accent-primary dark:text-accent-cyan shrink-0 ml-2" />}
                  </DropdownMenuItem>
                );
              })}
              
              <DropdownMenuSeparator className="bg-glass" />
              <DropdownMenuItem asChild className="focus:bg-glass">
                <Link href="/settings" className="flex items-center justify-center gap-1.5 w-full py-1.5 text-xs font-medium text-accent-primary dark:text-accent-cyan">
                  <Settings className="h-3.5 w-3.5" />
                  <span>Manage Keys & Endpoints</span>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Theme Switcher */}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
