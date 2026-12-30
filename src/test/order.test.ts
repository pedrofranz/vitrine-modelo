import { expect, test, vi } from "vitest";

// As fotos não importam para o cálculo.
vi.mock("@/assets/caneca.jpg", () => ({ default: "rosas.jpg" }));
vi.mock("@/assets/buque-lirios-rosa.jpg", () => ({ default: "lirios.jpg" }));
vi.mock("@/assets/buque-formatura.jpg", () => ({ default: "formatura.jpg" }));
vi.mock("@/assets/buques-rosas-e-flores-brancas.jpg", () => ({ default: "claras.jpg" }));

import { catalog } from "@/lib/catalog";
import * as order from "@/lib/order";

const plain = (text: string) => text.replace(/\u00a0/g, " ");
let n = 0;
const makeId = () => `l${++n}`;

test("Casa + Presente + até R$ 129,99 retorna só o Caneca Âmbar", () => {
  const found = order.filterProducts(catalog, { query: "", category: "Casa", occasion: "Presente", price: "ate-129" });
  expect(found.map((p) => p.name)).toEqual(["Caneca Âmbar"]);
});

test("a busca ignora acentos e maiúsculas", () => {
  const found = order.filterProducts(catalog, { ...order.emptyFilters, query: "LUMINARIA" });
  expect(found.map((p) => p.name)).toEqual(["Luminária Nuvem"]);
});

test("sem filtros aparecem os seis produtos na ordem do catálogo", () => {
  expect(order.filterProducts(catalog, order.emptyFilters).map((p) => p.id)).toEqual(catalog.map((p) => p.id));
  expect(order.filterProducts(catalog, { ...order.emptyFilters, query: "inexistente" })).toEqual([]);
});

test("faixas de preço usam o preço base", () => {
  const names = (price: order.PriceBand) =>
    order.filterProducts(catalog, { ...order.emptyFilters, price }).map((p) => p.priceCents);
  expect(names("ate-129")).toEqual([11990]);
  expect(names("130-159")).toEqual([13990, 14990, 15990]);
  expect(names("160-mais")).toEqual([16990, 18990]);
});

test("2 canecas com extra somam R$ 279,60 e, com 1 Vaso Horizonte, o total é R$ 429,50", () => {
  let lines = order.addToOrder([], { productId: "caneca", quantity: 2, complements: ["extra"] }, makeId);
  lines = order.addToOrder(lines, { productId: "vaso", quantity: 1, complements: [] }, makeId);
  const summary = order.summarizeOrder(lines, catalog);
  expect(summary.lines[0]?.subtotalCents).toBe(27960);
  expect(summary.totalCents).toBe(42950);
  expect(summary.itemCount).toBe(3);
  expect(plain(order.formatBRL(summary.totalCents))).toBe("R$ 429,50");
});

test("complementos diferentes ficam em linhas separadas; iguais somam até 10 e o excedente vira nova linha", () => {
  const base = { productId: "caneca" };
  let lines = order.addToOrder([], { ...base, complements: ["extra"], quantity: 7 }, makeId);
  lines = order.addToOrder(lines, { productId: base.productId, complements: [], quantity: 1 }, makeId);
  expect(lines.map((l) => l.quantity)).toEqual([7, 1]);
  lines = order.addToOrder(lines, { productId: base.productId, complements: ["extra"], quantity: 5 }, makeId);
  expect(lines.map((l) => l.quantity)).toEqual([10, 1, 2]);
  expect(lines[2]?.complements).toEqual(["extra"]);
});

test("mensagem do cartão só fica na linha quando o cartão está selecionado", () => {
  const without = order.addToOrder([], { productId: "kit", quantity: 1, complements: [], cardMessage: "Oi" }, makeId);
  expect(without[0]?.cardMessage).toBeUndefined();
  const withCard = order.addToOrder([], { productId: "kit", quantity: 1, complements: ["cartao"], cardMessage: " Oi " }, makeId);
  expect(withCard[0]?.cardMessage).toBe("Oi");
});

test("alterar quantidade e remover linha atualizam total e contador", () => {
  let lines = order.addToOrder([], { productId: "caneca", quantity: 2, complements: ["extra"] }, makeId);
  lines = order.addToOrder(lines, { productId: "vaso", quantity: 1, complements: [] }, makeId);
  lines = order.setLineQuantity(lines, lines[0]?.lineId ?? "", 99);
  expect(lines[0]?.quantity).toBe(10);
  expect(lines[0]?.complements).toEqual(["extra"]);
  lines = order.removeLine(lines, lines[0]?.lineId ?? "");
  const summary = order.summarizeOrder(lines, catalog);
  expect(summary.totalCents).toBe(14990);
  expect(summary.itemCount).toBe(1);
});

test("data passada é recusada; hoje e futuro são aceitos", () => {
  const now = new Date(2026, 11, 29, 15, 52);
  expect(order.isTodayOrFuture(new Date(2026, 11, 28, 23, 59), now)).toBe(false);
  expect(order.isTodayOrFuture(new Date(2026, 11, 29, 0, 1), now)).toBe(true);
  expect(order.isTodayOrFuture(new Date(2027, 0, 2), now)).toBe(true);
  expect(order.formatDate(new Date(2027, 0, 2))).toBe("02/01/2027");
});

test("a prévia segue o modelo do pedido fictício", () => {
  let lines = order.addToOrder([], { productId: "caneca", quantity: 2, complements: ["extra"] }, makeId);
  lines = order.addToOrder(lines, { productId: "vaso", quantity: 1, complements: [] }, makeId);
  const text = order.buildPreviewMessage({
    summary: order.summarizeOrder(lines, catalog),
    modality: "retirada",
    date: null,
    note: "Parabéns pela conquista!",
  });
  expect(plain(text)).toBe(
    [
      "PEDIDO FICTÍCIO — DEMONSTRAÇÃO",
      "",
      "2 × Caneca Âmbar",
      "Complemento: Acessório extra por unidade",
      "Subtotal ilustrativo: R$ 279,60",
      "",
      "1 × Vaso Horizonte",
      "Subtotal ilustrativo: R$ 149,90",
      "",
      "Modalidade: Retirada simulada",
      "Data preferida: a combinar na simulação",
      "Total ilustrativo: R$ 429,50",
      "",
      "Mensagem fictícia: Parabéns pela conquista!",
    ].join("\n"),
  );
});
