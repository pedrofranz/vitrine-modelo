import { Minus, Plus } from "lucide-react";

import { MAX_PER_LINE } from "@/lib/order";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  /** Nome do produto, para o rótulo dos botões. */
  label: string;
}

const button =
  "inline-flex size-11 items-center justify-center rounded-md text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40";

export function QuantityStepper({ value, onChange, label }: QuantityStepperProps) {
  return (
    <div role="group" aria-label={`Quantidade de ${label}`} className="inline-flex items-center rounded-lg border border-input bg-card">
      <button type="button" className={button} disabled={value <= 1} onClick={() => onChange(value - 1)} aria-label="Diminuir quantidade">
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <output aria-live="polite" className="min-w-10 text-center font-semibold tabular-nums">
        {value}
      </output>
      <button
        type="button"
        className={button}
        disabled={value >= MAX_PER_LINE}
        onClick={() => onChange(value + 1)}
        aria-label="Aumentar quantidade"
      >
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
