import { brand } from "@/lib/template-config";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check } from "lucide-react";
import { useState } from "react";

import { ProductPhoto } from "@/components/site/ProductPhoto";
import { QuantityStepper } from "@/components/site/QuantityStepper";
import { Checkbox } from "@/components/ui/checkbox";
import { type ComplementId, complements, findProductBySlug, type Product } from "@/lib/catalog";
import { useDemo } from "@/lib/demo-store";
import { CARD_MESSAGE_MAX, clampQuantity, formatBRL, unitCents } from "@/lib/order";

export const Route = createFileRoute("/produto/$slug")({
  head: ({ params }) => {
    const product = findProductBySlug(params.slug);
    const title = product ? `${product.name} — ${brand.name} (demonstração)` : "Produto não encontrado — " + brand.name;
    const description = product
      ? `${product.description} Produto, preço e condições ilustrativos.`
      : "Este produto não existe na demonstração.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ProdutoPage,
});

function ProdutoPage() {
  const { slug } = Route.useParams();
  const product = findProductBySlug(slug);
  if (!product) {
    return (
      <div className="site-container py-20 text-center">
        <h1 className="text-4xl text-foreground">Produto não encontrado</h1>
        <Link
          to="/"
          hash="catalogo"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md px-3 font-semibold text-primary underline underline-offset-4"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Voltar ao catálogo
        </Link>
      </div>
    );
  }
  return <ProductDetail key={product.id} product={product} />;
}

function ProductDetail({ product }: { product: Product }) {
  const { addLine } = useDemo();
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<ComplementId[]>([]);
  const [cardMessage, setCardMessage] = useState("");
  const [added, setAdded] = useState(false);

  const withCard = selected.includes("cartao");
  const subtotal = unitCents(product, selected) * quantity;

  const toggle = (id: ComplementId, on: boolean) => {
    // Mantém a ordem do catálogo, para que escolhas iguais formem sempre a mesma linha.
    setSelected(product.complements.filter((other) => (other === id ? on : selected.includes(other))));
    if (id === "cartao" && !on) setCardMessage("");
    setAdded(false);
  };

  const add = () => {
    addLine({
      productId: product.id,
      quantity,
      complements: selected,
      ...(withCard && cardMessage.trim() ? { cardMessage } : {}),
    });
    setAdded(true);
  };

  return (
    <div className="site-container py-6">
      <Link
        to="/"
        hash="catalogo"
        className="inline-flex min-h-11 items-center gap-2 rounded-md pr-3 font-semibold text-primary hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Voltar ao catálogo
      </Link>

      <div className="mt-4 grid gap-8 min-[900px]:grid-cols-2 min-[900px]:gap-12">
        <ProductPhoto
          src={product.image}
          alt={product.alt}
          fit="contain"
          priority
          className="mx-auto max-w-md self-start rounded-[18px] border border-border shadow-soft"
        />

        <div>
          <p className="text-sm font-medium text-muted-foreground">{product.category}</p>
          <h1 className="mt-1 text-4xl leading-tight text-foreground">{product.name}</h1>
          <p className="mt-3 text-lg text-muted-foreground">{product.description}</p>
          <p className="mt-4 text-2xl font-semibold tabular-nums text-foreground">{formatBRL(product.priceCents)}</p>
          <p className="mt-1 text-sm text-muted-foreground">Produtos, preços e condições ilustrativos</p>

          <h2 className="mt-6 font-sans text-sm font-medium text-muted-foreground">Ocasiões</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {product.occasions.map((occasion) => (
              <li key={occasion} className="rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground">
                {occasion}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex items-center justify-between gap-4">
            <span className="font-medium text-foreground">Quantidade</span>
            <QuantityStepper
              value={quantity}
              label={product.name}
              onChange={(value) => {
                setQuantity(clampQuantity(value));
                setAdded(false);
              }}
            />
          </div>

          <fieldset className="mt-8">
            <legend className="font-display text-2xl text-foreground">Complementos</legend>
            <p className="mt-1 text-sm text-muted-foreground">Opcionais e fictícios, cobrados por unidade do produto</p>
            <ul className="mt-3 divide-y divide-border rounded-[14px] border border-border bg-card">
              {product.complements.map((id) => {
                const complement = complements[id];
                const checked = selected.includes(id);
                return (
                  <li key={id} className="px-4">
                    <div className="flex min-h-14 items-center gap-3">
                      <Checkbox
                        id={`complemento-${id}`}
                        checked={checked}
                        onCheckedChange={(state) => toggle(id, state === true)}
                        className="size-5"
                      />
                      <label htmlFor={`complemento-${id}`} className="flex min-h-11 flex-1 cursor-pointer items-center justify-between gap-3">
                        <span className="font-medium text-foreground">{complement.label}</span>
                        <span className="text-sm tabular-nums text-muted-foreground">
                          + {formatBRL(complement.priceCents)} por unidade
                        </span>
                      </label>
                    </div>
                    {id === "cartao" && checked ? (
                      <div className="pb-4">
                        <label htmlFor="mensagem-cartao" className="mb-2 block text-sm font-medium text-foreground">
                          Mensagem fictícia do cartão
                        </label>
                        <textarea
                          id="mensagem-cartao"
                          value={cardMessage}
                          onChange={(e) => {
                            setCardMessage(e.target.value.slice(0, CARD_MESSAGE_MAX));
                            setAdded(false);
                          }}
                          maxLength={CARD_MESSAGE_MAX}
                          rows={3}
                          aria-describedby="mensagem-cartao-ajuda"
                          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-base text-foreground"
                        />
                        <p id="mensagem-cartao-ajuda" className="mt-1 flex justify-between gap-3 text-sm text-muted-foreground">
                          <span>Não inclua dados pessoais</span>
                          <span className="tabular-nums">
                            {cardMessage.length}/{CARD_MESSAGE_MAX}
                          </span>
                        </p>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </fieldset>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[14px] bg-secondary p-4">
            <p aria-live="polite" className="text-secondary-foreground">
              <span className="block text-sm">Subtotal</span>
              <span className="text-2xl font-semibold tabular-nums">{formatBRL(subtotal)}</span>
            </p>
            <button
              type="button"
              onClick={add}
              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-lg bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary-hover sm:flex-none"
            >
              Adicionar ao pedido
            </button>
          </div>

          <div role="status" className="mt-4">
            {added ? (
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[14px] border border-border bg-card px-4 py-2 text-foreground">
                <Check aria-hidden="true" className="size-4 text-primary" />
                <span className="font-medium">Adicionado ao pedido</span>
                <Link
                  to="/pedido"
                  className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
                >
                  Ver meu pedido
                </Link>
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
