import { useEffect, useRef, useState } from 'react';
import { Upload, Plus, RotateCcw, Layers3, Download, Video, Trash2, ArrowDownUp, Palette, Compass } from 'lucide-react';
import { GlassSlabLogo } from './components/glass-slab-logo/glass-slab-logo';

const initialColors = ['#ffe45c','#ffc23c','#ff8a3d','#ff5a5a','#ff4fa3'];
const palettes: {name:string; group:string; colors:string[]}[] = [
  {name:'Ciano → Violeta',group:'Frias',colors:['#00FFFF','#00BFFF','#0080FF','#5544FF','#A020F0']},
  {name:'Oceano',group:'Azuis',colors:['#D9F3FF','#80D8FF','#29B6F6','#1565C0','#081B5A']},
  {name:'Azul elétrico',group:'Azuis',colors:['#B8F3FF','#58D8FF','#168BFF','#3454FF','#6B2CFF']},
  {name:'Verde esmeralda',group:'Verdes',colors:['#D9FFE8','#8FFFC1','#35D69A','#008F72','#064B49']},
  {name:'Menta',group:'Verdes',colors:['#E2FFF6','#A8F0D0','#66D9B5','#28A99B','#176B78']},
  {name:'Fogo',group:'Quentes',colors:['#FFF3A6','#FFC247','#FF8738','#F04438','#A91546']},
  {name:'Pôr do sol',group:'Quentes',colors:['#FFE45C','#FFC23C','#FF8A3D','#FF5A5A','#FF4FA3']},
  {name:'Rosa & roxo',group:'Vibrantes',colors:['#FFE0F1','#FF9BCF','#F05AA8','#A94BDB','#542A9C']},
  {name:'Lavanda',group:'Vibrantes',colors:['#F0E8FF','#D0B7FF','#A78BFA','#7955D9','#432477']},
  {name:'Terra',group:'Quentes',colors:['#F5E6C8','#D8B887','#B77B52','#854B38','#422A2A']},
  {name:'Monocromático',group:'Neutras',colors:['#FFFFFF','#C9CDD5','#9299A5','#555D6B','#171B24']},
];
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
function hexToRgb(hex:string) { const v=hex.replace('#',''); const full=v.length===3?v.split('').map(x=>x+x).join(''):v; const n=parseInt(full,16); return {r:(n>>16)&255,g:(n>>8)&255,b:n&255}; }
function rgbToHex(r:number,g:number,b:number) { return '#'+[r,g,b].map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join('').toUpperCase(); }

export default function App() {
  const [logo,setLogo] = useState(`${import.meta.env.BASE_URL}logo.svg`);
  const [colors,setColors] = useState<string[]>(initialColors);
  const [slabs,setSlabs] = useState(22);
  const [elevation,setElevation] = useState(47);
  const [paletteGroup,setPaletteGroup] = useState('Todas');
  const [paletteName,setPaletteName] = useState('Pôr do sol');
  const [recording,setRecording] = useState(false);
  const [videoFormat,setVideoFormat] = useState<'auto'|'mp4'|'webm'>('auto');
  const [pngSize,setPngSize] = useState(1024);
  const [transparentPng,setTransparentPng] = useState(true);\n  const [gyroEnabled,setGyroEnabled] = useState(true);\n  const [gyroPermissionGranted,setGyroPermissionGranted] = useState(false);
  const [pngBackground,setPngBackground] = useState('#09090D');
  const fileRef = useRef<HTMLInputElement>(null);
  const slabRef = useRef<any>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  function importLogo(file?:File) { if (!file) return; const reader=new FileReader(); reader.onload=()=>setLogo(String(reader.result)); reader.readAsDataURL(file); }  useEffect(() => {
    window.dispatchEvent(new CustomEvent('glass-slab-gyro-toggle',{detail:{enabled:true}}));
  }, []);

  async function toggleGyroscope() {
    const orientation = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted'|'denied'> };
    // iOS requires a direct user gesture before it will grant motion access.
    if (gyroEnabled && typeof orientation.requestPermission === 'function' && !gyroPermissionGranted) {
      try {
        const permission = await orientation.requestPermission();
        if (permission !== 'granted') {
          window.alert('Permita o acesso ao movimento para usar o giroscópio.');
          return;
        }
        setGyroPermissionGranted(true);
        window.dispatchEvent(new CustomEvent('glass-slab-gyro-toggle',{detail:{enabled:true}}));
      } catch {
        window.alert('Não foi possível acessar o giroscópio neste navegador.');
      }
      return;
    }
    const next = !gyroEnabled;
    setGyroEnabled(next);
    window.dispatchEvent(new CustomEvent('glass-slab-gyro-toggle',{detail:{enabled:next}}));
  }

  function changeColor(i:number,value:string) { setColors(old=>old.map((c,index)=>index===i?value.toUpperCase():c)); }
  function addColor() { if(colors.length<6)setColors(old=>[...old,'#FFFFFF']); }
  function removeColor(i:number) { if(colors.length>2)setColors(old=>old.filter((_,index)=>index!==i)); }
  function invertColors() { setColors(old=>[...old].reverse()); }
  function applyPalette(name:string) { const p=palettes.find(x=>x.name===name); if(p){setColors([...p.colors]);setPaletteName(p.name);} }
  function getCanvas() { return frameRef.current?.querySelector('canvas') as HTMLCanvasElement|null; }
  function exportPng() {
    const source=getCanvas();
    if(!source)return window.alert('O canvas do componente ainda não está pronto.');
    try {
      const scan=document.createElement('canvas');scan.width=source.width;scan.height=source.height;
      const scanContext=scan.getContext('2d',{willReadFrequently:true});
      if(!scanContext)return window.alert('Não foi possível ler a imagem para exportação.');
      scanContext.drawImage(source,0,0);
      const image=scanContext.getImageData(0,0,source.width,source.height);
      const data=image.data; let minX=source.width,minY=source.height,maxX=-1,maxY=-1;
      for(let y=0;y<source.height;y++) for(let x=0;x<source.width;x++) {
        if(data[(y*source.width+x)*4+3]>8){if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;}
      }
      if(maxX<minX||maxY<minY)return window.alert('Não há conteúdo visível para exportar.');
      const pad=Math.round(Math.max(maxX-minX+1,maxY-minY+1)*0.10);
      minX=Math.max(0,minX-pad);minY=Math.max(0,minY-pad);
      maxX=Math.min(source.width-1,maxX+pad);maxY=Math.min(source.height-1,maxY+pad);
      const cropW=maxX-minX+1,cropH=maxY-minY+1,size=pngSize;
      const output=document.createElement('canvas');output.width=size;output.height=size;
      const ctx=output.getContext('2d');
      if(!ctx)return window.alert('Não foi possível preparar o PNG.');
      if(!transparentPng){ctx.fillStyle=pngBackground;ctx.fillRect(0,0,size,size);}
      const scale=Math.min(size/cropW,size/cropH);
      const w=cropW*scale,h=cropH*scale;
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      ctx.drawImage(source,minX,minY,cropW,cropH,(size-w)/2,(size-h)/2,w,h);
      const a=document.createElement('a');a.download=`glass-slab-studio-${size}.png`;
      output.toBlob(blob=>{if(!blob)return window.alert('Não foi possível exportar o PNG.');const url=URL.createObjectURL(blob);a.href=url;a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1500);},'image/png');
    } catch { window.alert('Não foi possível preparar a imagem. Verifique se o canvas permite exportação.'); }
  }
  function exportAnimation() { const canvas=getCanvas();if(!canvas)return window.alert('O canvas ainda não está pronto.');const stream=canvas.captureStream(60);const candidates=videoFormat==='mp4'?['video/mp4;codecs="avc1.42E01E"','video/mp4']:videoFormat==='webm'?['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm']:['video/mp4;codecs="avc1.42E01E"','video/mp4','video/webm;codecs=vp9','video/webm'];const mime=candidates.find(t=>MediaRecorder.isTypeSupported(t));if(!mime){stream.getTracks().forEach(t=>t.stop());return window.alert('MP4/WebM não disponível neste ambiente.');}const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:18000000});const chunks:BlobPart[]=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};rec.onstop=()=>{const ext=mime.includes('mp4')?'mp4':'webm';const url=URL.createObjectURL(new Blob(chunks,{type:mime}));const a=document.createElement('a');a.href=url;a.download=`glass-slab.${ext}`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);stream.getTracks().forEach(t=>t.stop());setRecording(false);};setRecording(true);rec.start();slabRef.current?.replay?.();window.setTimeout(()=>{if(rec.state==='recording')rec.stop();},4200); }


  const visiblePalettes=palettes.filter(p=>paletteGroup==='Todas'||p.group===paletteGroup);
  return <main className="app-shell" aria-label="Glass Slab Studio">
    <header className="topbar">
      <div className="titlebar-left">
        <div className="window-dots" aria-label="Controles da janela macOS"><i className="dot-red"/><i className="dot-yellow"/><i className="dot-green"/></div>
        <div className="brand-copy"><strong>Glass Slab Studio</strong></div>
      </div>
      <div className="toolbar">
        <button className="add-logo-button" title="Importar foto" aria-label="Importar foto" onClick={()=>fileRef.current?.click()}><Upload size={16}/><span>Importar foto</span></button>
        <button className={`gyro-button ${gyroEnabled?'active':''}`} title={gyroEnabled?'Desativar giroscópio':'Ativar giroscópio'} aria-label={gyroEnabled?'Desativar giroscópio':'Ativar giroscópio'} aria-pressed={gyroEnabled} onClick={toggleGyroscope}><Compass size={16}/><span>{gyroEnabled?'Giroscópio ativo':'Giroscópio'}</span></button>
        <button className="reset-button toolbar-reset" title="Restaurar" aria-label="Restaurar" onClick={()=>{setLogo(`${import.meta.env.BASE_URL}logo.svg`);setColors([...initialColors]);setSlabs(22);setElevation(47);slabRef.current?.replay?.();}}><RotateCcw size={14}/></button>
        <input ref={fileRef} type="file" accept="image/svg+xml,image/png,image/webp,image/jpeg" hidden onChange={e=>importLogo(e.target.files?.[0])}/>
      </div>
    </header>
    <div className="workspace">
      <section className="editor">
        
        <div className="preview-stage"><div className="component-frame" ref={frameRef}>
          <GlassSlabLogo ref={slabRef} logo={logo} colors={colors} slabs={slabs} elevation={elevation} tilt={180} backgroundColor="transparent" maxDpr={4} intro={true} style={{height:"100%", width:"100%", maxWidth:"100%", maxHeight:"100%", objectFit:"contain"}}/>
        </div></div>
        <div className="render-status" aria-label="Renderização ativa"><span className="render-live-dot"/></div>
      </section>
      <aside className="controls-panel">
        <div className="controls-heading"><h2>Ajuste do projeto</h2></div>
        <div className="controls-scroll">
          <details className="control-section" open><summary>CORES DA PEÇA <span className="hint">· de cima para baixo</span></summary><div className="section-content">
            <div className="color-editor">{colors.map((c,i)=>{const rgb=hexToRgb(c);return <div className="color-row rgb-row" key={i}>
              <span className="color-index">{i+1}</span><input aria-label={`Cor ${i+1}`} type="color" value={c} onChange={e=>changeColor(i,e.target.value)}/>
              <div className="rgb-fields"><code>{c.toUpperCase()}</code><div className="rgb-inputs">{(['r','g','b'] as const).map(ch=><label key={ch}>{ch.toUpperCase()}<input type="number" min="0" max="255" value={rgb[ch]} onChange={e=>changeColor(i,rgbToHex(ch==='r'?Number(e.target.value):rgb.r,ch==='g'?Number(e.target.value):rgb.g,ch==='b'?Number(e.target.value):rgb.b))}/></label>)}</div></div>
              {colors.length>2&&<button className="icon-button" title="Remover cor" onClick={()=>removeColor(i)}><Trash2 size={13}/></button>}
            </div>})}</div>
            <div className="color-actions"><button className="add-item" disabled={colors.length>=6} onClick={addColor}><Plus size={14}/> Cor</button><button className="add-item" onClick={invertColors}><ArrowDownUp size={14}/> Inverter ordem</button></div>
          </div></details>
          <details className="control-section" open><summary><Palette size={13}/> COLEÇÕES</summary><div className="section-content">
            <div className="palette-filters"><select value={paletteGroup} onChange={e=>setPaletteGroup(e.target.value)}><option>Todas</option><option>Azuis</option><option>Verdes</option><option>Quentes</option><option>Frias</option><option>Vibrantes</option><option>Neutras</option></select></div>
            <div className="palette-grid">{visiblePalettes.map(p=><button key={p.name} className={`palette-option ${paletteName===p.name?'active':''}`} onClick={()=>applyPalette(p.name)} title={p.name}><span className="swatches">{p.colors.map((c,i)=><i key={i} style={{background:c}}/>)}</span><b>{p.name}</b></button>)}</div>
          </div></details>
          <details className="control-section" open><summary><Layers3 size={13}/> CAMADAS DE VIDRO</summary><div className="section-content">
            <div className="layer-panel"><div className="layer-label"><Layers3 size={14}/> <b>{slabs} camadas</b></div><input type="range" min="4" max="80" step="1" value={slabs} onChange={e=>setSlabs(Number(e.target.value))}/><div className="range-ends"><span>4 · leve</span><span>80 · denso</span></div><small>Mais camadas aumentam a densidade visual e o custo de renderização; não aumentam, por si só, a resolução em pixels.</small></div>
          </div></details>
          <details className="control-section" open><summary>ÂNGULO DA CÂMERA</summary><div className="section-content">
            <div className="layer-panel"><div className="layer-label"><b>Elevação</b><strong>{Math.round(elevation)}°</strong></div><input type="range" min="0" max="100" value={elevation} onChange={e=>setElevation(Number(e.target.value))}/><div className="range-ends"><span>Superior</span><span>Inferior</span></div></div>
          </div></details>
          <details className="control-section"><summary>EXPORTAÇÃO</summary><div className="section-content"><div className="export-panel"><label>Tamanho do ícone PNG</label><select value={pngSize} onChange={e=>setPngSize(Number(e.target.value))}><option value={512}>512 × 512</option><option value={1024}>1024 × 1024 (recomendado)</option><option value={2048}>2048 × 2048</option></select><label className="export-transparent"><input type="checkbox" checked={transparentPng} onChange={e=>setTransparentPng(e.target.checked)}/> Fundo realmente transparente</label>{!transparentPng&&<label>Cor do fundo <input type="color" value={pngBackground} onChange={e=>setPngBackground(e.target.value)}/></label>}<small>O desenho é recortado automaticamente, centralizado e ajustado em um arquivo quadrado sem deformar. A transparência original é preservada.</small><label>Formato da animação</label><select value={videoFormat} onChange={e=>setVideoFormat(e.target.value as any)}><option value="auto">Automático</option><option value="mp4">MP4</option><option value="webm">WebM</option></select><small>Captura da animação original a 60 FPS. Formatos disponíveis dependem do Electron.</small><div className="export-actions"><button onClick={exportPng}><Download size={15}/> Exportar ícone PNG</button><button onClick={exportAnimation} disabled={recording}><Video size={15}/>{recording?'Gravando…':'Exportar animação'}</button></div></div></div></details>
          <div className="sidebar-foot"><span>COMPONENTE ORIGINAL</span><strong>ReactDrops · Glass Slab Logo</strong><span>Aplicativo local</span></div>
        </div>
      </aside>
    </div>
  </main>;
}
