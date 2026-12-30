# Vitrine Modelo

Template independente para apresentar catálogos de pequenos comércios. A loja, os itens e os valores da configuração inicial são fictícios. As ilustrações SVG em `src/assets/` foram criadas para este demonstrativo.

## Recursos e stack

- Vitrine responsiva com galeria, busca por nome ou descrição e filtros de categoria, ocasião e preço.
- Detalhes de produto, complementos, seleção de quantidade e resumo de pedido simulado.
- Marca, catálogo, canais e localização configuráveis. Os contatos de exemplo são ilustrativos e não direcionam a perfis reais.
- React, TypeScript, TanStack Start, Vite, Tailwind CSS e Embla. Testes com Vitest e Testing Library.

## Rodar e validar

Use Node.js 24. Para instalar as versões do `bun.lock`, rode `npx --yes bun install --frozen-lockfile` com Bun disponível na plataforma. O fluxo abaixo usa npm no Windows:

```powershell
npm.cmd install --no-package-lock
npm.cmd run dev
```

Abra o endereço local exibido pelo Vite. Em outro terminal, na mesma pasta, rode:

```powershell
npx.cmd --no-install tsc --noEmit
npm.cmd test
npm.cmd run build
```

## Adaptar para outro comércio

1. Duplique esta pasta sem `node_modules`, `.output`, `.wrangler` ou arquivos de credenciais. Edite [template-config.ts](src/lib/template-config.ts) para mudar nome, logo, textos, galeria, produtos, categorias, ocasiões, faixas de preço, complementos e contatos. Use centavos inteiros para os preços e IDs únicos para os produtos. Ordene as faixas pelo limite máximo e mantenha `Infinity` como última faixa aberta.
2. Personalize os tokens de cores no início de [styles.css](src/styles.css). Coloque suas imagens autorizadas em `src/assets/` e importe-as na configuração.
3. Para uma papelaria, configure cadernos e acessórios com opções de embalagem. Para uma padaria, use pães e kits com tamanhos ou adicionais. Para uma loja de utilidades, organize por ambiente ou ocasião. A galeria usa as imagens selecionadas na configuração.
4. A configuração inicial mostra canais fictícios sem links ativos e endereço e horários de exemplo. Para adaptar a vitrine, preencha `storefront.location` e `storefront.channels` apenas com links e informações públicos autorizados. Sem esses dados, as seções ficam ocultas. `showReviewPlaceholder` mostra apenas uma indicação demonstrativa, sem depoimentos ou notas inventadas.

O pedido fica em memória e termina numa prévia local, sem enviar mensagens, solicitar dados pessoais ou habilitar pagamento. Links externos são opcionais e separados da simulação.

## Preview privado

O build gera `.output/server/wrangler.json` com verificação de credenciais antes de servir páginas ou arquivos. O código usa o usuário `demo` e lê o secret de runtime `DEMO_PASSWORD`. Sem secret válido, responde 503. Para uma futura publicação autorizada, configure um nome de Worker exclusivo em `vite.config.ts`, use senha forte no secret e verifique páginas, arquivos e previews por HTTPS antes de compartilhar. A execução local via Vite continua disponível para edição.
