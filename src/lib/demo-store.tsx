import { createContext, type ReactNode, useCallback, useContext, useMemo, useRef, useState } from "react";

import { catalog } from "./catalog";
import {
  addToOrder,
  emptyFilters,
  type Filters,
  type LineConfig,
  type Modality,
  type OrderLine,
  type OrderSummary,
  removeLine as removeFrom,
  setLineQuantity,
  summarizeOrder,
} from "./order";

interface DemoState {
  summary: OrderSummary;
  filters: Filters;
  setFilters: (filters: Filters) => void;
  addLine: (config: LineConfig) => void;
  setQuantity: (lineId: string, quantity: number) => void;
  removeLine: (lineId: string) => void;
  modality: Modality | null;
  setModality: (modality: Modality) => void;
  /** Valor do campo de data, "AAAA-MM-DD", ou vazio. */
  date: string;
  setDate: (date: string) => void;
  note: string;
  setNote: (note: string) => void;
}

const DemoContext = createContext<DemoState | null>(null);

/** Pedido, filtros e preferências só em memória: recarregar a página reinicia a demonstração. */
export function DemoProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<OrderLine[]>([]);
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [modality, setModality] = useState<Modality | null>(null);
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const counter = useRef(0);

  const addLine = useCallback((config: LineConfig) => {
    setLines((current) => addToOrder(current, config, () => `linha-${++counter.current}`));
  }, []);
  const setQuantity = useCallback((lineId: string, quantity: number) => {
    setLines((current) => setLineQuantity(current, lineId, quantity));
  }, []);
  const removeLine = useCallback((lineId: string) => {
    setLines((current) => removeFrom(current, lineId));
  }, []);

  const summary = useMemo(() => summarizeOrder(lines, catalog), [lines]);

  const value = useMemo<DemoState>(
    () => ({ summary, filters, setFilters, addLine, setQuantity, removeLine, modality, setModality, date, setDate, note, setNote }),
    [summary, filters, addLine, setQuantity, removeLine, modality, date, note],
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoState {
  const state = useContext(DemoContext);
  if (!state) throw new Error("useDemo precisa do DemoProvider");
  return state;
}
