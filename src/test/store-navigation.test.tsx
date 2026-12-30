import { QueryClient } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRouter,
  RouterProvider,
  type RootRouteOptions,
} from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { storefront } from "@/lib/template-config";
import { routeTree } from "@/routeTree.gen";

const rootOptions = routeTree.options as typeof routeTree.options &
  Pick<RootRouteOptions, "shellComponent">;
const shellComponent = rootOptions.shellComponent;

function renderSite(path = "/") {
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
    context: { queryClient: new QueryClient() },
  });

  render(<RouterProvider router={router} />);
  return router;
}

beforeEach(() => {
  // The SSR document shell loads stylesheets that jsdom cannot resolve.
  delete rootOptions.shellComponent;
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  cleanup();
  if (shellComponent) rootOptions.shellComponent = shellComponent;
  vi.restoreAllMocks();
});

describe("Vitrine demonstrativa", () => {
  it("mostra a marca, o catálogo e mostra dados demonstrativos sem links de contato ativos", async () => {
    renderSite();
    expect(await screen.findByRole("heading", { name: "Catálogo" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Vitrine Modelo — início" }).querySelector("img")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Avaliações" })).toHaveTextContent("Espaço demonstrativo");
    expect(screen.getByRole("region", { name: "Onde estamos" })).toHaveTextContent("endereço fictício");
    const channels = within(screen.getByRole("region", { name: "Canais da loja" }));
    expect(channels.getByText("Instagram")).toBeInTheDocument();
    expect(channels.queryByRole("link")).not.toBeInTheDocument();
  });
  it("renderiza dados opcionais configurados, inclusive mapa e canais", async () => {
    const original = { ...storefront };
    storefront.location = { venue: "Local de teste", street: "Endereço de teste", city: "Cidade fictícia", hours: "Horário de exemplo", mapsUrl: "https://example.com/mapa" };
    storefront.channels = [{ label: "Canal de teste", url: "https://example.com/canal" }];
    storefront.showReviewPlaceholder = true;
    try {
      renderSite();
      const location = await screen.findByRole("region", { name: "Onde estamos" });
      expect(location).toHaveTextContent("Horário de exemplo");
      expect(within(location).getByRole("link", { name: "Abrir no mapa" })).toHaveAttribute("href", "https://example.com/mapa");
      expect(within(screen.getByRole("region", { name: "Canais da loja" })).getByRole("link", { name: "Canal de teste" })).toHaveAttribute("target", "_blank");
      expect(screen.getByRole("region", { name: "Avaliações" })).toHaveTextContent("Espaço demonstrativo");
    } finally { Object.assign(storefront, original); }
  });
  it("mantém o pedido e a prévia local separados do WhatsApp de atendimento", async () => {
    const router = renderSite();
    fireEvent.click(
      await screen.findByRole("link", { name: "Ver detalhes: Caneca Âmbar" }),
    );
    fireEvent.click(await screen.findByRole("button", { name: "Adicionar ao pedido" }));
    fireEvent.click(screen.getByRole("link", { name: "Meu pedido, 1 item" }));
    fireEvent.click(await screen.findByRole("radio", { name: "Retirada simulada" }));
    expect(screen.queryByRole("link", { name: /WhatsApp oficial/ })).not.toBeInTheDocument();

    const open = vi.spyOn(window, "open");
    const fetch = vi.spyOn(globalThis, "fetch");
    fireEvent.click(screen.getByRole("button", { name: "Simular pedido pelo WhatsApp" }));

    const preview = await screen.findByRole("dialog", { name: "Prévia para WhatsApp" });
    expect(preview).toHaveTextContent("Simulação — nenhuma mensagem será enviada");
    expect(preview).toHaveTextContent("Demonstração · Loja fictícia");
    expect(preview).toHaveTextContent("PEDIDO FICTÍCIO — DEMONSTRAÇÃO");
    expect(preview).toHaveTextContent("Caneca Âmbar");
    expect(within(preview).queryByRole("link")).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/pedido");
    expect(open).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });
});
