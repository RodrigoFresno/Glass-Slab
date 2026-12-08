# GitHub Pages

A publicação é automática pelo workflow `.github/workflows/deploy.yml`.

1. Abra **Settings → Pages** no repositório.
2. Em **Build and deployment → Source**, selecione **GitHub Actions**.
3. Aguarde o workflow **Build and deploy Glass Slab Studio** terminar.
4. O site será publicado no endereço do GitHub Pages do repositório.

O workflow instala as dependências, busca o componente Glass Slab Logo no registro oficial ReactDrops por meio do script `scripts/ensure-reactdrops-component.mjs`, executa `npm run build` e publica a pasta `dist/`.

Para desenvolvimento local, execute `npm install` e `npm run dev`. O componente oficial é preparado automaticamente antes de iniciar o Vite.

O projeto usa `base: './'` no Vite para funcionar sob o caminho de subpasta do GitHub Pages.
