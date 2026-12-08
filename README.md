# Glass Slab Studio

Editor React + Vite com interface preparada para desktop e mobile.

## O que foi ajustado nesta versão

- Layout desktop com painel de configurações independente e rolável.
- Pré-visualização permanece visível enquanto o painel lateral é rolado.
- Layout mobile-first: a prévia fica fixa no topo da área de trabalho enquanto as configurações ficam abaixo e rolam normalmente.
- Barra de ações horizontalmente rolável em telas estreitas.
- Removida a largura mínima fixa de 920 px; a interface aceita telas a partir de 320 px.
- Caminhos relativos para funcionar em hospedagem sob subpasta, como GitHub Pages.
- Ícone/logo inicial usa `import.meta.env.BASE_URL`, evitando caminho absoluto quebrado em repositórios.

## Executar localmente

Requer Node.js 22 ou superior.

```bash
npm install
npm run dev
```

## Gerar build web

```bash
npm run build
```

O resultado será criado em `dist/`. Para publicar no GitHub Pages, configure o Pages para publicar a pasta `dist` (via GitHub Actions ou artefato de deploy).

## BLOQUEIO: arquivo do componente principal ausente

O ZIP recebido não contém `src/components/glass-slab-logo/glass-slab-logo.tsx` (nem a pasta `src/components/glass-slab-logo`). Porém, `src/App.tsx` importa esse componente. Sem esse arquivo, o projeto não compila e não pode ser publicado ainda.

O componente é o renderizador de vidro ray-traced original; esta adaptação preserva a chamada e os controles existentes, sem substituí-lo por um efeito falso. É necessário fornecer a pasta `src/components/glass-slab-logo` que estava no projeto completo para concluir e validar o build.

## Nota de licença

O README original identifica o renderizador como componente ReactDrops e recomenda verificar a licença antes de redistribuir. A licença publicada pelo fornecedor permite o uso em aplicações, mas restringe a redistribuição do componente como biblioteca, kit, template ou pacote de código. Verifique a permissão aplicável antes de tornar público um repositório que inclua o código-fonte do componente.
