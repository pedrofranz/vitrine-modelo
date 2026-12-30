import { brand, storefront } from "@/lib/template-config";
import { Link, useMatchRoute } from "@tanstack/react-router";
import { Flower2, MapPin, ShoppingBag } from "lucide-react";

import { StoreAddress, StoreChannels } from "@/components/site/StoreInformation";
import { useDemo } from "@/lib/demo-store";

export const DEMO_NOTICE = brand.demoNotice;
const logoClass = "h-[3.75rem] w-[6.25rem] rounded-md object-cover object-[50%_46%] sm:h-[4.5rem] sm:w-[7.5rem]";

/** A faixa que todas as páginas e o painel de simulação exibem. */
export function DemoBanner() {
  return (
    <p className="bg-secondary px-4 py-2 text-center text-sm font-medium text-secondary-foreground">{DEMO_NOTICE}</p>
  );
}

export function SiteHeader() {
  const { summary } = useDemo();
  const count = summary.itemCount;
  return (
    <header className="border-b border-border bg-background">
      <DemoBanner />
      <div className="site-container grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 pt-2 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:py-1">
        <Link to="/" aria-label={brand.name + " — início"} className="w-fit rounded-md">
          <img src={brand.logo} alt="" width={400} height={400} className={logoClass} />
        </Link>
        <nav aria-label="Principal" className="order-3 col-span-2 grid grid-cols-2 gap-2 border-t border-border py-2 sm:order-none sm:col-span-1 sm:flex sm:border-0">
          <Link
            to="/"
            hash="catalogo"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover sm:px-3"
          >
            <Flower2 aria-hidden="true" className="size-4 shrink-0" />
            Catálogo
          </Link>
          {storefront.location && (<Link
            to="/"
            hash="onde-estamos"
            className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-medium text-primary hover:bg-muted sm:gap-2 sm:px-3"
          >
            <MapPin aria-hidden="true" className="size-4 shrink-0" />
            Onde estamos
          </Link>)}
        </nav>
        <Link
          to="/pedido"
          aria-label={`Meu pedido, ${count} ${count === 1 ? "item" : "itens"}`}
          className="order-2 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-card px-2.5 text-sm font-medium text-foreground hover:bg-muted sm:order-none sm:gap-2 sm:px-4"
        >
          <ShoppingBag aria-hidden="true" className="size-4" />
          <span>Meu pedido</span>
          <span
            aria-hidden="true"
            className="inline-flex min-w-6 items-center justify-center rounded-full bg-primary px-1.5 text-sm font-semibold tabular-nums text-primary-foreground"
          >
            {count}
          </span>
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const matchRoute = useMatchRoute();
  const isOrder = Boolean(matchRoute({ to: "/pedido" }));

  return (
    <footer className="border-t border-border bg-card">
      <div className="site-container grid gap-5 py-6 text-sm text-muted-foreground md:grid-cols-2">
        <div>
          <img src={brand.logo} alt={brand.name} width={400} height={400} className={`${logoClass} mb-2`} />
          <p>{DEMO_NOTICE}</p>
        </div>
        {isOrder ? (
          <p>Pedido fictício. A simulação não envia mensagens.</p>
        ) : (
          <div>
            <StoreAddress />
            {storefront.channels.length > 0 && <nav aria-label="Canais da loja" className="mt-2">
              <StoreChannels />
            </nav>}
          </div>
        )}
      </div>
    </footer>
  );
}
