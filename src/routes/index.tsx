import { brand, storefront } from "@/lib/template-config";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, Search } from "lucide-react";
import { useMemo } from "react";

import { FilterGroup } from "@/components/site/FilterGroup";
import { HeroCarousel } from "@/components/site/HeroCarousel";
import { ProductPhoto } from "@/components/site/ProductPhoto";
import { StoreChannels, StoreLocation, StoreReviews } from "@/components/site/StoreInformation";
import { catalog, categories, heroSlides, occasions } from "@/lib/catalog";
import { useDemo } from "@/lib/demo-store";
import { emptyFilters, filterProducts, formatBRL, priceBands } from "@/lib/order";

// A rota inicial não define og:image: a hospedagem fornece a imagem de prévia.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: brand.name + " — demonstração" },
      {
        name: "description",
        content:
          brand.metadataDescription,
      },
      { property: "og:title", content: brand.name + " — demonstração" },
      {
        property: "og:description",
        content: brand.metadataDescription,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Vitrine,
});

const categoryOptions = [
  { value: "all" as const, label: "Todas" },
  ...categories.map((c) => ({ value: c, label: c })),
];
const occasionOptions = [
  { value: "all" as const, label: "Todas" },
  ...occasions.map((o) => ({ value: o, label: o })),
];

const primaryAction =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-4 font-semibold text-primary-foreground hover:bg-primary-hover sm:px-6";

function Vitrine() {
  const { filters, setFilters } = useDemo();
  const results = useMemo(() => filterProducts(catalog, filters), [filters]);

  return (
    <div>
      <div className="border-b border-border bg-secondary/45">
        <section
          aria-labelledby="abertura-titulo"
          className="site-container grid items-center gap-4 py-4 sm:py-6 min-[900px]:grid-cols-2 min-[900px]:gap-6"
        >
          <div className="rounded-[18px] border border-border/80 bg-card/75 p-5 sm:p-8 lg:p-10">
            <h1
              id="abertura-titulo"
              className="max-w-[18ch] text-[clamp(1.85rem,4.4vw,3.6rem)] leading-[1.08] text-balance text-foreground"
            >
              {brand.title}
            </h1>
            <p className="mt-3 max-w-[40ch] text-pretty text-muted-foreground sm:text-lg">
              {brand.description}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 sm:mt-5 sm:gap-x-4">
              <a href="#catalogo" className={primaryAction}>
                Ver catálogo
                <ArrowDown aria-hidden="true" className="size-4" />
              </a>
              {storefront.channels.length > 0 && (<a
                href="#canais-da-loja"
                className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-semibold text-primary hover:underline sm:text-base"
              >
                Canais da loja
              </a>)}
            </div>
          </div>
          {heroSlides.length > 0 && <HeroCarousel slides={heroSlides} />}
        </section>
      </div>

      <section
        id="catalogo"
        aria-labelledby="catalogo-titulo"
        className="site-container scroll-mt-4 py-6 sm:py-8"
      >
        <h2 id="catalogo-titulo" className="text-3xl text-foreground">
          Catálogo
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Produtos, preços e condições ilustrativos
        </p>

        <div className="mt-4 grid gap-4 rounded-[18px] border border-border bg-card p-4 sm:p-6 min-[900px]:grid-cols-[minmax(0,0.8fr)_minmax(0,1.15fr)_minmax(0,1.1fr)] min-[900px]:gap-x-6">
          <div className="min-[900px]:col-span-3">
            <label htmlFor="busca" className="mb-2 block text-sm font-medium text-muted-foreground">
              Buscar flores ou presentes
            </label>
            <div className="relative max-w-xl">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="busca"
                type="search"
                value={filters.query}
                onChange={(e) => setFilters({ ...filters, query: e.target.value })}
                placeholder="Buscar flores ou presentes"
                autoComplete="off"
                className="min-h-12 w-full rounded-lg border border-input bg-background pl-10 pr-4 text-base text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>
          <FilterGroup
            legend="Categoria"
            name="categoria"
            options={categoryOptions}
            value={filters.category}
            onChange={(category) => setFilters({ ...filters, category })}
          />
          <FilterGroup
            legend="Ocasião"
            name="ocasiao"
            options={occasionOptions}
            value={filters.occasion}
            onChange={(occasion) => setFilters({ ...filters, occasion })}
          />
          <FilterGroup
            legend="Faixa de preço"
            name="preco"
            options={priceBands}
            value={filters.price}
            onChange={(price) => setFilters({ ...filters, price })}
          />
        </div>

        <p aria-live="polite" className="mt-4 text-sm font-medium text-muted-foreground">
          {results.length === 1 ? "1 produto encontrado" : `${results.length} produtos encontrados`}
        </p>

        {results.length === 0 ? (
          <div className="mt-3 rounded-[18px] border border-border bg-card p-6 text-center sm:p-8">
            <h3 className="text-2xl text-foreground">Nenhum produto encontrado</h3>
            <button
              type="button"
              onClick={() => setFilters(emptyFilters)}
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg border border-primary px-5 font-semibold text-primary hover:bg-muted"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <ul className="mt-3 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 min-[900px]:grid-cols-3 min-[900px]:gap-6">
            {results.map((product) => (
              <li
                key={product.id}
                className="flex flex-col rounded-[18px] border border-border bg-card p-3 sm:p-4"
              >
                <ProductPhoto
                  src={product.image}
                  alt={product.alt}
                  className="aspect-[4/3] rounded-xl shadow-photo min-[1280px]:aspect-[3/2] [&_img]:object-[50%_53%]"
                />
                <div className="flex flex-1 flex-col p-2 pt-4 sm:px-2.5 sm:pt-5">
                  <p className="text-sm font-medium text-muted-foreground">{product.category}</p>
                  <h3 className="mt-1 text-2xl leading-snug text-foreground">{product.name}</h3>
                  <p className="mt-2 flex-1 text-muted-foreground">{product.description}</p>
                  <p className="mt-3 text-lg font-semibold tabular-nums text-foreground">
                    {formatBRL(product.priceCents)}
                  </p>
                  <Link
                    to="/produto/$slug"
                    params={{ slug: product.slug }}
                    aria-label={`Ver detalhes: ${product.name}`}
                    className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 font-semibold text-primary-foreground hover:bg-primary-hover"
                  >
                    Ver detalhes
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      {storefront.showReviewPlaceholder && (<div className="border-y border-border bg-primary">
        <StoreReviews />
      </div>)}
      {(storefront.location || storefront.channels.length > 0) && (<div className="bg-secondary/25">
        <div className="site-container grid gap-4 py-6 sm:py-8 min-[900px]:grid-cols-2 min-[900px]:gap-6">
          <StoreLocation />
          {storefront.channels.length > 0 && (<section
            id="canais-da-loja"
            aria-labelledby="canais-da-loja-titulo"
            className="scroll-mt-4 rounded-[18px] border border-border bg-card/80 p-5 sm:p-6"
          >
            <h2 id="canais-da-loja-titulo" className="text-3xl text-foreground">
              Canais da loja
            </h2>
            <p className="mb-3 mt-2 max-w-prose text-muted-foreground">
              Conheça os canais de atendimento e redes da loja.
            </p>
            <StoreChannels />
          </section>)}
        </div>
      </div>)}
    </div>
  );
}
