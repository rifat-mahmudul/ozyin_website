"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

interface CountdownTimerProps {
  targetIso: string;
  compact?: boolean;
}

function computeParts(targetIso: string) {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return { days, hours, minutes, seconds, expired: diff === 0 };
}

function pad2(n: number) {
  return String(n).padStart(2, "0");
}

export function CountdownTimer({ targetIso, compact = false }: CountdownTimerProps) {
  const isClient = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetIso]);

  void tick;

  if (!isClient) {
    return (
      <span className="font-mono text-xs font-semibold">00:00:00</span>
    );
  }

  const { days, hours, minutes, seconds, expired } = computeParts(targetIso);

  if (expired) {
    return <span className="font-mono text-xs font-semibold text-amber-400">Ended</span>;
  }

  if (compact) {
    return (
      <span className="font-mono text-xs font-bold tracking-tight tabular-nums">
        {days > 0 ? `${days}d ` : ""}
        {pad2(hours)}:{pad2(minutes)}:{pad2(seconds)}
      </span>
    );
  }

  const blocks = [
    ...(days > 0 ? [{ label: "D", value: pad2(days) }] : []),
    { label: "H", value: pad2(hours) },
    { label: "M", value: pad2(minutes) },
    { label: "S", value: pad2(seconds) },
  ];

  return (
    <div className="inline-flex items-center gap-1.5 font-mono tabular-nums">
      {blocks.map((b) => (
        <div
          key={b.label}
          className="flex flex-col items-center rounded-lg border border-white/15 bg-carbon px-2 py-1 text-center"
        >
          <span className="text-xs font-bold text-white leading-none">{b.value}</span>
          <span className="mt-0.5 text-[9px] text-zinc-400 leading-none">{b.label}</span>
        </div>
      ))}
    </div>
  );
}
