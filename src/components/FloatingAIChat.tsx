import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bot, X } from 'lucide-react';
import { MedGemmaChat } from '@/components/MedGemmaChat';
import { cn } from '@/lib/utils';

/**
 * Doc O Clock AI chat — available on every page of the app.
 * WhatsApp-style: a launcher opens a chat panel with full message text.
 * Hidden on /ai-diagnostics (the full-page chat already lives there).
 *
 * Launcher placement (round 2, 2026-12-03 — the CEO's bar: a floating
 * button parked over content counts as hidden content):
 *  - "docked": in-flow button in MobileLayout's bottom-chrome row
 *    (mobile/tablet). Occupies layout space; covers nothing, ever.
 *  - "header": icon button in DesktopNav's action cluster (desktop).
 *  - "floating": the legacy fixed corner button — no live mount uses it
 *    any more; kept only so the component's default stays safe if it is
 *    ever rendered outside the shell.
 */
export const FloatingAIChat = ({
  variant = "floating",
}: {
  variant?: "floating" | "docked" | "header";
}) => {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  if (location.pathname === '/ai-diagnostics') {
    return null;
  }

  return (
    <>
      {/* Launcher button */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label="Open Doc O Clock AI chat"
          className={cn(
            variant === "floating" &&
              'fixed z-50 right-4 bottom-24 min-[1025px]:right-6 min-[1025px]:bottom-6 h-14 w-14 shadow-xl',
            variant === "docked" &&
              'relative h-14 w-14 shadow-lg',
            variant === "header" &&
              'relative h-10 w-10 rounded-pill text-white hover:bg-white/10 hover:text-white',
            variant !== "header" && 'rounded-full bg-primary text-primary-foreground',
            'flex items-center justify-center',
            'hover:scale-105 active:scale-95 transition-transform',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2'
          )}
        >
          <Bot className={variant === "header" ? "h-5 w-5" : "h-7 w-7"} />
          <span className={cn(
            "absolute flex",
            variant === "header" ? "-top-0.5 -right-0.5 h-3 w-3" : "-top-1 -right-1 h-4 w-4"
          )}>
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-full w-full bg-green-500 border-2 border-white" />
          </span>
        </button>
      )}

      {/* Chat panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Doc O Clock AI chat"
          className={cn(
            'fixed z-50 bg-background border shadow-2xl flex flex-col overflow-hidden',
            // Mobile/tablet: near-full-screen sheet above the bottom
            // chrome. In the docked shell the chrome is IN FLOW and
            // ~150px tall (launcher row + BottomNav), so the sheet's
            // bottom edge clears it at bottom-[10rem]; the legacy
            // floating shell cleared the floating nav at bottom-24.
            variant === "docked"
              ? 'inset-x-3 bottom-[10rem] top-20 rounded-2xl'
              : 'inset-x-3 bottom-24 top-20 rounded-2xl',
            // Desktop (>1024px only — the sm: card geometry put the panel
            // at bottom-8 on tablets where the BottomNav still exists):
            // floating card bottom-right
            'min-[1025px]:inset-x-auto min-[1025px]:top-auto min-[1025px]:right-6 min-[1025px]:bottom-8 min-[1025px]:w-[400px] min-[1025px]:h-[640px] min-[1025px]:max-h-[75vh] min-[1025px]:rounded-2xl'
          )}
        >
          {/* Brand header */}
          <div className="flex items-center gap-3 px-4 py-3 bg-primary text-primary-foreground shrink-0">
            <div className="h-10 w-10 rounded-full bg-white/25 flex items-center justify-center">
              <Bot className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold leading-tight">Doc O Clock</div>
              <div className="text-xs opacity-80 flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-green-400 inline-block" />
                Online • AI Medical Helper
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="h-9 w-9 rounded-full hover:bg-white/20 flex items-center justify-center transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Chat body — full WhatsApp-style conversation, no truncated text */}
          <div className="flex-1 min-h-0 [&>*]:h-full [&>*]:border-0 [&>*]:shadow-none [&>*]:rounded-none">
            <MedGemmaChat />
          </div>
        </div>
      )}
    </>
  );
};
