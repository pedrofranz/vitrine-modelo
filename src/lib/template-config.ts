import logo from "@/assets/marca.svg";
import caneca from "@/assets/caneca.svg";
import luminaria from "@/assets/luminaria.svg";
import vaso from "@/assets/vaso.svg";
import organizador from "@/assets/organizador.svg";
import kit from "@/assets/kit.svg";
import caderno from "@/assets/caderno.svg";

export const brand = {
  name: "Vitrine Modelo",
  logo,
  title: "Descubra produtos para o seu dia a dia",
  description: "Explore a seleção ilustrativa e monte um pedido fictício.",
  demoNotice: "Demonstração · Loja fictícia",
  metadataDescription: "Vitrine demonstrativa com catálogo ilustrativo e pedidos simulados.",
};

export interface PublicChannel { label: string; url?: string; detail?: string }
export interface PublicLocation { venue: string; street: string; shop?: string; district?: string; city: string; hours?: string; mapsUrl?: string; directionsUrl?: string }

export const storefront: { channels: PublicChannel[]; location: PublicLocation | null; showReviewPlaceholder: boolean } = {
  channels: [
    { label: "Instagram", detail: "@vitrine-modelo · perfil fictício" },
    { label: "TikTok", detail: "@vitrine-modelo · perfil fictício" },
    { label: "WhatsApp", detail: "Atendimento fictício · sem número ativo" },
    { label: "E-mail", detail: "contato@example.com · endereço de exemplo" },
  ],
  location: {
    venue: "Vitrine Modelo · endereço fictício",
    street: "Rua Exemplo, 100",
    district: "Bairro Modelo",
    city: "Cidade fictícia",
    hours: "Horário de exemplo: segunda a sexta, das 9h às 18h",
  },
  showReviewPlaceholder: true,
};

export const catalogue = {
  categories: ["Casa", "Escritório", "Kits"],
  occasions: ["Presente", "Casa nova", "Uso diário"],
  galleryIds: ["caneca", "luminaria", "vaso", "kit", "caderno"],
  priceBands: [
    { value: "ate-129", label: "Até R$ 129,99", maxCents: 12999 },
    { value: "130-159", label: "R$ 130 a R$ 159,99", maxCents: 15999 },
    { value: "160-mais", label: "A partir de R$ 160", maxCents: Infinity },
  ],
  complements: {
    extra: { id: "extra", label: "Acessório extra", priceCents: 1990, categories: ["Casa", "Escritório", "Kits"] },
    cartao: { id: "cartao", label: "Cartão", priceCents: 690, categories: ["Casa", "Escritório", "Kits"] },
    embalagem: { id: "embalagem", label: "Embalagem especial", priceCents: 1290, categories: ["Casa", "Kits"] },
  },
  products: [
    { id: "caneca", name: "Caneca Âmbar", category: "Casa", occasion: "Presente", priceCents: 11990, image: caneca, description: "Item de exemplo para a vitrine demonstrativa." },
    { id: "luminaria", name: "Luminária Nuvem", category: "Casa", occasion: "Casa nova", priceCents: 13990, image: luminaria, description: "Item de exemplo para a vitrine demonstrativa." },
    { id: "vaso", name: "Vaso Horizonte", category: "Casa", occasion: "Casa nova", priceCents: 14990, image: vaso, description: "Item de exemplo para a vitrine demonstrativa." },
    { id: "organizador", name: "Organizador Linha", category: "Escritório", occasion: "Uso diário", priceCents: 15990, image: organizador, description: "Item de exemplo para a vitrine demonstrativa." },
    { id: "kit", name: "Kit Pausa", category: "Kits", occasion: "Presente", priceCents: 16990, image: kit, description: "Item de exemplo para a vitrine demonstrativa." },
    { id: "caderno", name: "Caderno Traço", category: "Escritório", occasion: "Uso diário", priceCents: 18990, image: caderno, description: "Item de exemplo para a vitrine demonstrativa." },
  ],
};
