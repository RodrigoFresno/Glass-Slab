import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { platform } from 'node:os';

const component = 'src/components/glass-slab-logo/glass-slab-logo.tsx';
const styles = 'src/components/glass-slab-logo/glass-slab-logo.css';
const renderer = 'src/components/glass-slab-logo/glass-slab-logo-renderer.ts';

if (!existsSync(component) || !existsSync(styles)) {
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
}

for (const file of [component, styles, renderer]) {
  if (!existsSync(file)) {
    console.error(`[Glass Slab] Arquivo oficial ausente: ${file}`);
    process.exit(1);
  }
}

let source = readFileSync(renderer, 'utf8');
source = source.replace(
  'tilt: finite(value.tilt, d.tilt, 0, 20),',
  'tilt: finite(value.tilt, d.tilt, 0, 180),'
);
source = source.replace(
  'const pointer = { x: 0, y: 0, tx: 0, ty: 0 };',
  'const pointer = { x: 0, y: 0, tx: 0, ty: 0, dragging: false, lastX: 0, lastY: 0 };'
);

const oldHandlers = `  const onPointerMove = (event: PointerEvent) => {
    if (!tuning.tilt || motion.matches) return;
    const rect = host.getBoundingClientRect();
    pointer.tx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
    pointer.ty = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
    invalidate(false);
  };
  const onPointerLeave = () => {
    pointer.tx = 0;
    pointer.ty = 0;
    invalidate(false);
  };
  host.addEventListener('pointermove', onPointerMove);
  host.addEventListener('pointerleave', onPointerLeave);`;

const newHandlers = `  const onPointerDown = (event: PointerEvent) => {
    if (!tuning.tilt || motion.matches) return;
    pointer.dragging = true;
    pointer.lastX = event.clientX;
    pointer.lastY = event.clientY;
    try { host.setPointerCapture(event.pointerId); } catch {}
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!tuning.tilt || motion.matches) return;
    const rect = host.getBoundingClientRect();
    if (pointer.dragging) {
      // Dragging across one preview-width makes a complete 360-degree orbit.
      pointer.tx += ((event.clientX - pointer.lastX) / Math.max(rect.width, 1)) * 1.4;
      pointer.ty = Math.max(-1, Math.min(1,
        pointer.ty - ((event.clientY - pointer.lastY) / Math.max(rect.height, 1)) * 1.4
      ));
    } else {
      pointer.tx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1));
      pointer.ty = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1));
    }
    pointer.lastX = event.clientX;
    pointer.lastY = event.clientY;
    invalidate(false);
  };
  const onPointerUp = () => { pointer.dragging = false; };
  host.addEventListener('pointerdown', onPointerDown);
  host.addEventListener('pointermove', onPointerMove);
  host.addEventListener('pointerup', onPointerUp);
  host.addEventListener('pointercancel', onPointerUp);`;

if (source.includes(oldHandlers)) {
  source = source.replace(oldHandlers, newHandlers);
} else if (!source.includes("host.addEventListener('pointerdown', onPointerDown)")) {
  throw new Error('[Glass Slab] Não foi possível localizar os eventos originais do renderer.');
}

source = source.replace(
  "      host.removeEventListener('pointermove', onPointerMove);\n      host.removeEventListener('pointerleave', onPointerLeave);",
  "      host.removeEventListener('pointerdown', onPointerDown);\n      host.removeEventListener('pointermove', onPointerMove);\n      host.removeEventListener('pointerup', onPointerUp);\n      host.removeEventListener('pointercancel', onPointerUp);"
);

if (!source.includes('tilt: finite(value.tilt, d.tilt, 0, 180),') ||
    !source.includes("host.addEventListener('pointerdown', onPointerDown)") ||
    !source.includes('pointer.dragging = true')) {
  throw new Error('[Glass Slab] A validação do controle de órbita 360° falhou.');
}

writeFileSync(renderer, source);
console.log('[Glass Slab] Órbita 360° ativada: arraste horizontalmente; o ângulo permanece ao soltar.');
