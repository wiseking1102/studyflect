"use client";

import { useRef } from "react";

export type TabItem = { id: string; label: string; count?: number };

export function Tabs({
  items,
  activeId,
  onChange,
  label,
}: {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  label: string;
}) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  function move(from: number, delta: number) {
    const next = (from + delta + items.length) % items.length;
    const item = items[next];
    onChange(item.id);
    refs.current[item.id]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-surface-muted p-1"
    >
      {items.map((item, index) => {
        const selected = item.id === activeId;
        return (
          <button
            key={item.id}
            ref={(node) => {
              refs.current[item.id] = node;
            }}
            role="tab"
            type="button"
            id={`tab-${item.id}`}
            aria-selected={selected}
            aria-controls={`panel-${item.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                move(index, 1);
              }
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                move(index, -1);
              }
            }}
            className={[
              "min-h-10 shrink-0 rounded-full px-4 text-sm font-medium transition-colors duration-200",
              selected
                ? "bg-surface text-ink shadow-[var(--shadow-soft)]"
                : "text-ink-muted hover:text-ink",
            ].join(" ")}
          >
            {item.label}
            {typeof item.count === "number" ? (
              <span className="numbers ml-1.5 text-ink-muted">({item.count})</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
