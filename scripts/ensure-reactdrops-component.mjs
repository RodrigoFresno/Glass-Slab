import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { platform } from 'node:os';

const component = 'src/components/glass-slab-logo/glass-slab-logo.tsx';
const styles = 'src/components/glass-slab-logo/glass-slab-logo.css';

if (existsSync(component) && existsSync(styles)) {
  console.log('[Glass Slab] Componente ReactDrops original encontrado.');
  process.exit(0);
}

console.log('[Glass Slab] Instalando o componente oficial ReactDrops...');
const command = platform() === 'win32' ? 'npx.cmd' : 'npx';
const result = spawnSync(
  command,
  ['--yes', 'shadcn@latest', 'add', 'https://reactdrops.dev/r/glass-slab-logo.json', '--yes', '--overwrite'],
  { stdio: 'inherit', shell: platform() === 'win32' }
);

if (result.error) {
  console.error('[Glass Slab] Falha ao iniciar o instalador:', result.error.message);
  process.exit(1);
}
if (result.status !== 0) process.exit(result.status ?? 1);

if (!existsSync(component) || !existsSync(styles)) {
  console.error('[Glass Slab] O registro terminou, mas os arquivos oficiais do componente não foram encontrados.');
  process.exit(1);
}
console.log('[Glass Slab] Componente original instalado com sucesso.');
