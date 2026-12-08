import { useId } from "react";

// Marca do app. Para usar outro nome, troque APP_NAME (e o <title> do index.html).
export const APP_NAME = "DM Extremo";

export function Logo({ compact }: { compact?: boolean }) {
  // id único: a página pode ter dois logos (menu do celular e do computador)
  const gid = "logo-g-" + useId().replace(/:/g, "");
  return (
    <div className="flex items-center gap-2.5">
      <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id={gid} x1="0" x2="1">
            <stop offset="0" stopColor="#10b981" />
            <stop offset="1" stopColor="#34d399" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" className="fill-inverse" />
        <path d="M18 20h28a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H30l-9 7v-7h-3a4 4 0 0 1-4-4V24a4 4 0 0 1 4-4z" fill={`url(#${gid})`} />
        <path d="M34 25l-6 8h5l-2 6 7-9h-5z" className="fill-inverse" />
      </svg>
      {!compact && (
        <div className="leading-none">
          <div className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{APP_NAME}</div>
          <div className="mt-1 text-[10.5px] uppercase tracking-[0.08em] text-mute">por Conversão Extrema</div>
        </div>
      )}
    </div>
  );
}
