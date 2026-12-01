"use client";

import { FILAMENT_COLORS, swatchBackground } from "@/config/colors";
import { IconCheck } from "@/components/ui/icons";

export function Swatches({
  name,
  legend,
  value,
  onChange,
  disabledId,
  disabledReason,
}: {
  name: string;
  legend: string;
  value: string;
  onChange: (id: string) => void;
  disabledId?: string;
  disabledReason?: string;
}) {
  const current = FILAMENT_COLORS.find((c) => c.id === value);
  return (
    <fieldset>
      <legend className="mb-3 flex w-full items-baseline justify-between text-sm font-medium">
        <span>{legend}</span>
        <span className="font-normal text-muted">{current?.name}</span>
      </legend>
      <div className="flex flex-wrap gap-2 sm:gap-2.5">
        {FILAMENT_COLORS.map((c) => {
          const disabled = c.id === disabledId;
          const id = `${name}-${c.id}`;
          return (
            <div key={c.id}>
              <input
                type="radio"
                id={id}
                name={name}
                value={c.id}
                checked={value === c.id}
                disabled={disabled}
                onChange={() => onChange(c.id)}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                title={disabled ? `${c.name} — ${disabledReason}` : c.name}
                className="relative flex h-10 w-10 overflow-hidden sm:h-11 sm:w-11 cursor-pointer items-center justify-center rounded-full ring-1 ring-line-strong ring-offset-2 ring-offset-white transition peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-accent peer-disabled:cursor-not-allowed peer-disabled:opacity-40"
                style={{ background: swatchBackground(c) }}
              >
                <span className="sr-only">{c.name}{disabled ? ` (${disabledReason})` : ""}</span>
                {disabled && <span aria-hidden className="absolute h-[2px] w-[130%] rotate-45 rounded bg-ink/60" />}
                {value === c.id && (
                  <IconCheck width={18} height={18} strokeWidth={2.5} style={{ color: !c.secondHex && isLight(c.hex) ? "#0E0F11" : "#fff" }} className="drop-shadow-[0_1px_1px_rgb(0_0_0/0.4)]" />
                )}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}

function isLight(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) > 160;
}
