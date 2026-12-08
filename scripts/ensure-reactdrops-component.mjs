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
    if (!pointer.dragging) return;
    const dragSensitivity = 0.35;
    // Much longer deliberate drags are required; a tap or hover does not rotate.
    pointer.tx += ((event.clientX - pointer.lastX) / Math.max(rect.width, 1)) * dragSensitivity;
    pointer.ty = Math.max(-1, Math.min(1,
      pointer.ty - ((event.clientY - pointer.lastY) / Math.max(rect.height, 1)) * dragSensitivity
    ));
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

const gyroHandlers = `
  let gyroEnabled = true;
  let gyroBaseAlpha: number | null = null;
  let gyroBaseBeta: number | null = null;
  const onGyroToggle = (event: Event) => {
    gyroEnabled = Boolean((event as CustomEvent).detail?.enabled);
    gyroBaseAlpha = null;
    gyroBaseBeta = null;
  };
  const onDeviceOrientation = (event: DeviceOrientationEvent) => {
    if (!gyroEnabled || event.alpha == null || event.beta == null) return;
    if (gyroBaseAlpha === null) gyroBaseAlpha = event.alpha;
    if (gyroBaseBeta === null) gyroBaseBeta = event.beta;
    let yaw = event.alpha - gyroBaseAlpha;
    if (yaw > 180) yaw -= 360;
    if (yaw < -180) yaw += 360;
    // Reduced gain: small phone movements produce small camera movements.
    // The renderer eases pointer.x/y toward these targets for a smooth response.
    const gyroHorizontalGain = 0.35;
    const gyroVerticalGain = 0.40;
    pointer.tx = (yaw / 180) * gyroHorizontalGain;
    pointer.ty = Math.max(-1, Math.min(1,
      ((event.beta - gyroBaseBeta) / 75) * gyroVerticalGain
    ));
    invalidate(false);
  };
  window.addEventListener('glass-slab-gyro-toggle', onGyroToggle);
  window.addEventListener('deviceorientation', onDeviceOrientation);
`;
if (!source.includes("window.addEventListener('glass-slab-gyro-toggle', onGyroToggle)")) {
  source = source.replace(
    "  host.addEventListener('pointercancel', onPointerUp);",
    "  host.addEventListener('pointercancel', onPointerUp);\n" + gyroHandlers
  );
}
source = source.replace(
  "      host.removeEventListener('pointercancel', onPointerUp);",
  "      host.removeEventListener('pointercancel', onPointerUp);\n      window.removeEventListener('glass-slab-gyro-toggle', onGyroToggle);\n      window.removeEventListener('deviceorientation', onDeviceOrientation);"
);

if (!source.includes('tilt: finite(value.tilt, d.tilt, 0, 180),') ||
    !source.includes("host.addEventListener('pointerdown', onPointerDown)") ||
    !source.includes('pointer.dragging = true') || !source.includes("window.addEventListener('deviceorientation', onDeviceOrientation)")) {
  throw new Error('[Glass Slab] A validação do controle de órbita 360° falhou.');
}

writeFileSync(renderer, source);
console.log('[Glass Slab] Órbita 360° ativada: arraste horizontalmente; o ângulo permanece ao soltar.');
