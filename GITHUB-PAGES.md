# Publicação no GitHub Pages

1. Primeiro restaure o componente ausente em `src/components/glass-slab-logo/`.
2. Rode `npm install` e `npm run build` localmente.
3. Confirme que a pasta `dist/` foi gerada sem erros.
4. No GitHub, abra **Settings → Pages** e selecione a fonte de publicação adequada ao seu fluxo de deploy.
5. Publique o conteúdo de `dist/`.

O projeto usa `base: './'` no Vite para que os arquivos compilados usem caminhos relativos e funcionem quando o site estiver em `https://<usuario>.github.io/<repositorio>/`.

Não foi incluído um workflow automático nesta entrega porque o arquivo do componente principal não veio no ZIP; criar um deploy agora produziria uma publicação quebrada.
