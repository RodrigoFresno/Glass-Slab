# Glass Slab Studio

Editor React + Vite para desktop e mobile, usando o componente oficial **Glass Slab Logo** da ReactDrops.

## Executar localmente

Requer Node.js 22 ou superior.

```bash
npm install
npm run dev
```

O comando `npm run dev` verifica e instala automaticamente o componente oficial ReactDrops quando ele ainda não estiver presente.

## Build

```bash
npm run build
```

O comando de build também prepara o componente oficial antes de compilar. A instalação é feita a partir do registro oficial:

`https://reactdrops.dev/r/glass-slab-logo.json`

Não é necessário copiar manualmente a pasta do componente.

## GitHub Pages

O workflow em `.github/workflows/deploy.yml` compila e publica o site automaticamente a cada push na branch `main`.

Na primeira publicação, abra **Settings → Pages** no repositório e selecione **GitHub Actions** como fonte. Depois disso, os próximos pushes serão publicados automaticamente.

## Layout

- Desktop: painel de configurações e visor com rolagem independente.
- Mobile: prévia presa no topo enquanto as configurações rolam abaixo.
- Barra de ações horizontalmente rolável em telas estreitas.
- Caminhos relativos do Vite para hospedagem sob o endereço do repositório.

## Licença do componente

O componente Glass Slab Logo é fornecido pela ReactDrops. O projeto busca o código no registro oficial durante a instalação/build em vez de armazenar uma cópia do componente neste repositório. O uso e a distribuição devem respeitar a licença oficial do componente: https://reactdrops.dev/terms
