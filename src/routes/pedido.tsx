import { brand } from "@/lib/template-config";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";

import { ProductPhoto } from "@/components/site/ProductPhoto";
import { QuantityStepper } from "@/components/site/QuantityStepper";
import { DEMO_NOTICE } from "@/components/site/SiteChrome";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useDemo } from "@/lib/demo-store";
import {
  buildPreviewMessage,
  complementSummary,
  formatBRL,
  isTodayOrFuture,
  type Modality,
  modalityLabels,
  ORDER_NOTE_MAX,
  parseDateInput,
} from "@/lib/order";

export const Route = createFileRoute("/pedido")({
  head: () => ({
    meta: [
      { title: "Meu pedido — " + brand.name },
      { name: "description", content: "Revise o pedido fictício e veja uma prévia simulada da mensagem. Nada é enviado." },
      { property: "og:title", content: "Meu pedido — " + brand.name },
      { property: "og:description", content: "Revise o pedido fictício e veja uma prévia simulada da mensagem." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PedidoPage,
});

const modalities: Modality[] = ["entrega", "retirada"];
const primaryAction =
  "inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary-hover";
const quietAction =
  "inline-flex min-h-12 items-center justify-center rounded-lg border border-primary px-6 font-semibold text-primary hover:bg-muted";

function toInputDate(date: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

function PedidoPage() {
  const demo = useDemo();
  const { summary, modality, date, note } = demo;
  const firstOptionRef = useRef<HTMLButtonElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);
  const [modalityMissing, setModalityMissing] = useState(false);
  // Um campo de data com digitação incompleta ou impossível devolve valor vazio; o navegador marca badInput.
  const [dateBad, setDateBad] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  const parsed = date ? parseDateInput(date) : null;
  const dateInvalid = dateBad || (date !== "" && (parsed === null || !isTodayOrFuture(parsed, new Date())));

  if (summary.lines.length === 0) {
    return (
      <div className="site-container py-20 text-center">
        <h1 className="text-4xl text-foreground">Seu pedido de demonstração está vazio</h1>
        <Link to="/" hash="catalogo" className={`${primaryAction} mt-6`}>
          Explorar catálogo
        </Link>
      </div>
    );
  }

  const simulate = () => {
    if (!modality) {
      setModalityMissing(true);
      firstOptionRef.current?.focus();
      firstOptionRef.current?.scrollIntoView({ block: "center" });
      return;
    }
    if (dateInvalid) {
      dateRef.current?.focus();
      return;
    }
    // Calculado a partir do estado atual toda vez que o painel abre.
    setPreview(buildPreviewMessage({ summary, modality, date: parsed, note }));
  };

  return (
    <div className="site-container py-8">
      <h1 className="text-4xl text-foreground">Meu pedido</h1>
      <p className="mt-1 text-sm text-muted-foreground">Produtos, preços e condições ilustrativos</p>

      <div className="mt-6 grid gap-10 min-[900px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] min-[900px]:gap-12">
        <ul className="divide-y divide-border self-start rounded-[18px] border border-border bg-card">
          {summary.lines.map(({ line, product, subtotalCents }) => (
            <li key={line.lineId} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 p-4">
              <div className="w-20 sm:w-24">
                <ProductPhoto src={product.image} alt={product.alt} marked={false} className="rounded-xl border border-border" />
              </div>
              <div className="min-w-0">
                <h2 className="font-sans text-lg font-semibold text-foreground">{product.name}</h2>
                {line.complements.length > 0 ? (
                  <p className="mt-1 text-sm text-muted-foreground">{complementSummary(line.complements)}</p>
                ) : null}
                {line.cardMessage ? (
                  <p className="mt-1 break-words text-sm text-muted-foreground">Mensagem fictícia do cartão: {line.cardMessage}</p>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <QuantityStepper
                    value={line.quantity}
                    label={product.name}
                    onChange={(quantity) => demo.setQuantity(line.lineId, quantity)}
                  />
                  <p className="text-right">
                    <span className="block text-xs text-muted-foreground">Subtotal ilustrativo</span>
                    <span className="font-semibold tabular-nums text-foreground">{formatBRL(subtotalCents)}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => demo.removeLine(line.lineId)}
                  aria-label={`Remover ${product.name}`}
                  className="mt-1 inline-flex min-h-11 items-center rounded-md font-semibold text-destructive underline underline-offset-4"
                >
                  Remover
                </button>
              </div>
            </li>
          ))}
        </ul>

        <div className="grid gap-8 self-start">
          <fieldset>
            <legend id="modalidade-titulo" className="font-display text-2xl text-foreground">
              Como você prefere receber?
            </legend>
            <RadioGroup
              value={modality ?? ""}
              onValueChange={(value) => {
                demo.setModality(value as Modality);
                setModalityMissing(false);
              }}
              aria-labelledby="modalidade-titulo"
              aria-describedby={modalityMissing ? "modalidade-erro" : "modalidade-ajuda"}
              aria-invalid={modalityMissing}
              className="mt-3 gap-0 divide-y divide-border rounded-[14px] border border-border bg-card"
            >
              {modalities.map((value, index) => (
                <div key={value} className="flex min-h-14 items-center gap-3 px-4">
                  <RadioGroupItem id={`modalidade-${value}`} value={value} ref={index === 0 ? firstOptionRef : undefined} className="size-5" />
                  <label htmlFor={`modalidade-${value}`} className="flex min-h-11 flex-1 cursor-pointer items-center font-medium text-foreground">
                    {modalityLabels[value]}
                  </label>
                </div>
              ))}
            </RadioGroup>
            {modalityMissing ? (
              <p id="modalidade-erro" role="alert" className="mt-2 text-sm font-medium text-destructive">
                Escolha entrega ou retirada para simular
              </p>
            ) : null}
            <p id="modalidade-ajuda" className="mt-2 text-sm text-muted-foreground">
              A modalidade e a data servem apenas para a simulação
            </p>
          </fieldset>

          <div>
            <label htmlFor="data-preferida" className="mb-2 block font-medium text-foreground">
              Data preferida <span className="font-normal text-muted-foreground">(opcional)</span>
            </label>
            <input
              id="data-preferida"
              ref={dateRef}
              type="date"
              value={date}
              min={toInputDate(new Date())}
              onChange={(e) => {
                demo.setDate(e.target.value);
                setDateBad(e.target.validity.badInput);
              }}
              onBlur={(e) => setDateBad(e.target.validity.badInput)}
              aria-invalid={dateInvalid}
              aria-describedby={dateInvalid ? "data-erro" : undefined}
              className="min-h-12 w-full max-w-xs rounded-lg border border-input bg-card px-3 text-base text-foreground"
            />
            {dateInvalid ? (
              <p id="data-erro" role="alert" className="mt-2 text-sm font-medium text-destructive">
                Escolha hoje ou uma data futura
              </p>
            ) : null}
          </div>

          <div>
            <label htmlFor="mensagem-pedido" className="mb-2 block font-medium text-foreground">
              Mensagem fictícia do pedido <span className="font-normal text-muted-foreground">(opcional)</span>
            </label>
            <textarea
              id="mensagem-pedido"
              value={note}
              onChange={(e) => demo.setNote(e.target.value.slice(0, ORDER_NOTE_MAX))}
              maxLength={ORDER_NOTE_MAX}
              rows={4}
              aria-describedby="mensagem-pedido-ajuda"
              className="w-full rounded-lg border border-input bg-card px-3 py-2 text-base text-foreground"
            />
            <p id="mensagem-pedido-ajuda" className="mt-1 flex justify-between gap-3 text-sm text-muted-foreground">
              <span>Use apenas texto fictício. Não inclua dados pessoais</span>
              <span className="tabular-nums">
                {note.length}/{ORDER_NOTE_MAX}
              </span>
            </p>
          </div>

          <div className="rounded-[18px] bg-secondary p-5">
            <p aria-live="polite" className="flex items-baseline justify-between gap-4 text-secondary-foreground">
              <span className="font-medium">Total ilustrativo</span>
              <span className="font-display text-3xl tabular-nums">{formatBRL(summary.totalCents)}</span>
            </p>
            <div className="mt-5 grid gap-3">
              <button type="button" onClick={simulate} className={primaryAction}>
                Simular pedido pelo WhatsApp
              </button>
              <Link to="/" hash="catalogo" className={`${quietAction} bg-card`}>
                Continuar escolhendo
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={preview !== null} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="max-h-[90vh] gap-0 overflow-y-auto p-0 sm:max-w-lg [&>button]:hidden">
          <DialogDescription className="rounded-t-lg bg-primary px-5 py-3 text-center text-sm font-semibold text-primary-foreground">
            Simulação — nenhuma mensagem será enviada
          </DialogDescription>
          <p className="bg-secondary px-5 py-2 text-center text-sm font-medium text-secondary-foreground">{DEMO_NOTICE}</p>
          <div className="p-5">
            <DialogTitle className="font-display text-3xl font-normal leading-tight tracking-normal text-foreground">
              Prévia para WhatsApp
            </DialogTitle>
            <p className="mt-4 select-text whitespace-pre-wrap break-words rounded-[14px] border border-border bg-background p-4 text-[15px] leading-relaxed text-foreground">
              {preview}
            </p>
            <DialogClose className={`${primaryAction} mt-5 w-full`}>Voltar ao pedido</DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
