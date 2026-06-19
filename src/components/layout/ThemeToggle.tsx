'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-9 h-9 rounded-md bg-transparent border border-glass" />;
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className="glass glass-border glass-hover text-text-primary"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? (
        <Sun className="h-5 w-5 text-amber-500 transition-all hover:scale-110" />
      ) : (
        <Moon className="h-5 w-5 text-indigo-600 transition-all hover:scale-110" />
      )}
    </Button>
  );
}
