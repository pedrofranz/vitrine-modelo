import { catalogue } from "./template-config";
import { type Category, type ComplementId, complements, type Occasion, type Product } from "./catalog";

export const MAX_PER_LINE = 10;
export const CARD_MESSAGE_MAX = 120;
export const ORDER_NOTE_MAX = 200;

export interface OrderLine {
  lineId: string;
  productId: string;
  quantity: number;
  complements: ComplementId[];
  cardMessage?: string;
}

export interface LineConfig {
  productId: string;
  quantity: number;
  complements: ComplementId[];
  cardMessage?: string;
}

export type Modality = "entrega" | "retirada";
export const modalityLabels: Record<Modality, string> = {
  entrega: "Entrega simulada",
  retirada: "Retirada simulada",
};

export type PriceBand = string;
export const priceBands = [{ value: "all", label: "Qualquer preço" }, ...catalogue.priceBands];

export interface Filters {
  query: string;
  category: Category | "all";
  occasion: Occasion | "all";
  price: PriceBand;
}

export const emptyFilters: Filters = { query: "", category: "all", occasion: "all", price: "all" };

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** Centavos inteiros como "R$ 119,90". */
export function formatBRL(cents: number): string {
  return brl.format(cents / 100);
}

/** Minúsculas e sem acentos, para a busca. */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function inBand(cents: number, band: PriceBand): boolean {
  if (band === "all") return true;
  const index = catalogue.priceBands.findIndex(item => item.value === band);
  const range = catalogue.priceBands[index];
  return !!range && cents > (catalogue.priceBands[index - 1]?.maxCents ?? -1) && cents <= range.maxCents;
}

/** Filtros combinados com lógica E, pelo preço base; mantém a ordem do catálogo. */
export function filterProducts(products: readonly Product[], filters: Filters): Product[] {
  const query = normalize(filters.query);
  return products.filter(
    (p) =>
      (query === "" || normalize(`${p.name} ${p.description}`).includes(query)) &&
      (filters.category === "all" || p.category === filters.category) &&
      (filters.occasion === "all" || p.occasions.includes(filters.occasion)) &&
      inBand(p.priceCents, filters.price),
  );
}

export function clampQuantity(quantity: number): number {
  return Math.min(MAX_PER_LINE, Math.max(1, Math.round(quantity)));
}

/** Preço de uma unidade com os complementos escolhidos, em centavos. */
export function unitCents(product: Product, selected: readonly ComplementId[]): number {
  return selected.reduce((sum, id) => sum + complements[id].priceCents, product.priceCents);
}

export interface PricedLine {
  line: OrderLine;
  product: Product;
  subtotalCents: number;
}

export interface OrderSummary {
  lines: PricedLine[];
  totalCents: number;
  itemCount: number;
}

/** A única função que deriva subtotais, total e contador do pedido. */
export function summarizeOrder(lines: readonly OrderLine[], products: readonly Product[]): OrderSummary {
  const priced: PricedLine[] = [];
  for (const line of lines) {
    const product = products.find((p) => p.id === line.productId);
    if (!product) continue;
    priced.push({ line, product, subtotalCents: unitCents(product, line.complements) * line.quantity });
  }
  return {
    lines: priced,
    totalCents: priced.reduce((sum, l) => sum + l.subtotalCents, 0),
    itemCount: priced.reduce((sum, l) => sum + l.line.quantity, 0),
  };
}

function cleanMessage(config: Pick<LineConfig, "complements" | "cardMessage">): string | undefined {
  if (!config.complements.includes("cartao")) return undefined;
  const text = config.cardMessage?.trim().slice(0, CARD_MESSAGE_MAX);
  return text ? text : undefined;
}

function configKey(config: Pick<LineConfig, "productId" | "complements" | "cardMessage">): string {
  return [config.productId, [...config.complements].sort().join("+"), cleanMessage(config) ?? ""].join("|");
}

/**
 * Soma em linhas de configuração igual até 10 unidades por linha; o excedente e as configurações
 * diferentes ficam em linhas novas.
 */
export function addToOrder(lines: readonly OrderLine[], config: LineConfig, makeId: () => string): OrderLine[] {
  const key = configKey(config);
  let remaining = clampQuantity(config.quantity);
  const next = lines.map((line) => {
    if (remaining === 0 || configKey(line) !== key || line.quantity >= MAX_PER_LINE) return line;
    const added = Math.min(MAX_PER_LINE - line.quantity, remaining);
    remaining -= added;
    return { ...line, quantity: line.quantity + added };
  });
  if (remaining > 0) {
    const message = cleanMessage(config);
    next.push({
      lineId: makeId(),
      productId: config.productId,
      quantity: remaining,
      complements: [...config.complements],
      ...(message ? { cardMessage: message } : {}),
    });
  }
  return next;
}

export function setLineQuantity(lines: readonly OrderLine[], lineId: string, quantity: number): OrderLine[] {
  return lines.map((l) => (l.lineId === lineId ? { ...l, quantity: clampQuantity(quantity) } : l));
}

export function removeLine(lines: readonly OrderLine[], lineId: string): OrderLine[] {
  return lines.filter((l) => l.lineId !== lineId);
}

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** Hoje ou uma data futura, pelo calendário local. */
export function isTodayOrFuture(date: Date, now: Date): boolean {
  return !Number.isNaN(date.getTime()) && startOfDay(date) >= startOfDay(now);
}

/** "AAAA-MM-DD" de um campo de data, como data local; null quando não é uma data real. */
export function parseDateInput(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

/** DD/MM/AAAA. */
export function formatDate(date: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(date.getDate())}/${two(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function complementSummary(selected: readonly ComplementId[]): string | undefined {
  if (selected.length === 0) return undefined;
  const names = selected.map((id) => complements[id].label);
  const last = names.pop();
  const list = names.length ? `${names.join(", ")} e ${last}` : last;
  return `${selected.length > 1 ? "Complementos" : "Complemento"}: ${list} por unidade`;
}

export interface PreviewInput {
  summary: OrderSummary;
  modality: Modality;
  date: Date | null;
  note: string;
}

/** O texto da prévia, montado a partir do estado atual do pedido. */
export function buildPreviewMessage({ summary, modality, date, note }: PreviewInput): string {
  const blocks: string[] = ["PEDIDO FICTÍCIO — DEMONSTRAÇÃO"];
  for (const { line, product, subtotalCents } of summary.lines) {
    const rows = [`${line.quantity} × ${product.name}`];
    const extras = complementSummary(line.complements);
    if (extras) rows.push(extras);
    if (line.cardMessage) rows.push(`Mensagem fictícia do cartão: ${line.cardMessage}`);
    rows.push(`Subtotal ilustrativo: ${formatBRL(subtotalCents)}`);
    blocks.push(rows.join("\n"));
  }
  blocks.push(
    [
      `Modalidade: ${modalityLabels[modality]}`,
      `Data preferida: ${date ? formatDate(date) : "a combinar na simulação"}`,
      `Total ilustrativo: ${formatBRL(summary.totalCents)}`,
    ].join("\n"),
  );
  const text = note.trim().slice(0, ORDER_NOTE_MAX);
  if (text) blocks.push(`Mensagem fictícia: ${text}`);
  return blocks.join("\n\n");
}
