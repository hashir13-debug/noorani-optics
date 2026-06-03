'use client';
import { useEffect, useRef, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

interface Glasses {
  id: string; name: string;
  shape: 'wayfarer' | 'round' | 'aviator' | 'rectangular' | 'cat-eye' | 'oval';
  frameColor: string; lensColor: string; lensOpacity: number;
  price?: string; productSlug?: string;
}
interface Pt { x: number; y: number; z: number; }
interface Pose { x: number; y: number; scale: number; angle: number; }
interface Ears { lx: number; ly: number; rx: number; ry: number; }

/* ── One-Euro Filter ─────────────────────────────────── */
class OneEuro {
  private x=0; private dx=0; private prev=0; private ok=false;
  constructor(private mc=1.0,private b=0.007,private dc=1.0){}
  private a(c:number,dt:number){const t=1/(2*Math.PI*c);return 1/(1+t/dt);}
  filter(raw:number,dt=1/30):number{
    if(!this.ok){this.x=raw;this.prev=raw;this.ok=true;return raw;}
    const d=(raw-this.prev)/dt;
    this.dx=this.a(this.dc,dt)*d+(1-this.a(this.dc,dt))*this.dx;
    this.x=this.a(this.mc+this.b*Math.abs(this.dx),dt)*raw+(1-this.a(this.mc+this.b*Math.abs(this.dx),dt))*this.x;
    this.prev=raw;return this.x;
  }
  reset(){this.ok=false;this.x=0;this.dx=0;this.prev=0;}
}

/* ── Pose Smoother — separate sin/cos to kill spin discontinuity ── */
class PoseSmoother {
  private px=new OneEuro(1.8,0.008);private py=new OneEuro(1.8,0.008);
  private ps=new OneEuro(2.2,0.008);
  private sinF=new OneEuro(2.5,0.002);private cosF=new OneEuro(2.5,0.002);
  private t=0;
  smooth(p:Pose):Pose{
    const now=performance.now(),dt=this.t?Math.min((now-this.t)/1000,0.1):1/30;
    this.t=now;
    const s=this.sinF.filter(Math.sin(p.angle),dt),c=this.cosF.filter(Math.cos(p.angle),dt);
    const ang=Math.max(-Math.PI/10,Math.min(Math.PI/10,Math.atan2(s,c)));
    return{x:this.px.filter(p.x,dt),y:this.py.filter(p.y,dt),scale:this.ps.filter(p.scale,dt),angle:ang};
  }
  reset(){[this.px,this.py,this.ps,this.sinF,this.cosF].forEach(f=>f.reset());this.t=0;}
}

class EarSmoother {
  private lx=new OneEuro(1.5,0.008);private ly=new OneEuro(1.5,0.008);
  private rx=new OneEuro(1.5,0.008);private ry=new OneEuro(1.5,0.008);private t=0;
  smooth(lm:Pt[],W:number,H:number):Ears{
    const now=performance.now(),dt=this.t?Math.min((now-this.t)/1000,0.1):1/30;
    this.t=now;
    const le=lm[234],re=lm[454];
    return{lx:this.lx.filter(le.x*W,dt),ly:this.ly.filter(le.y*H,dt),rx:this.rx.filter(re.x*W,dt),ry:this.ry.filter(re.y*H,dt)};
  }
  reset(){[this.lx,this.ly,this.rx,this.ry].forEach(f=>f.reset());this.t=0;}
}

/* ── Glasses catalogue ───────────────────────────────── */
const PRESETS:Glasses[]=[
  {id:'p1', name:'Classic Black Wayfarer',   shape:'wayfarer',    frameColor:'#111',    lensColor:'#0a0a0a',  lensOpacity:0.78},
  {id:'p2', name:'Gold Aviator',             shape:'aviator',     frameColor:'#c8a000', lensColor:'#5a8faa',  lensOpacity:0.52},
  {id:'p3', name:'Brown Tortoise Round',     shape:'round',       frameColor:'#5c2a0a', lensColor:'#7a5814',  lensOpacity:0.52},
  {id:'p4', name:'Silver Rectangular',       shape:'rectangular', frameColor:'#888',    lensColor:'#2a4a8a',  lensOpacity:0.42},
  {id:'p5', name:'Tortoise Cat Eye',         shape:'cat-eye',     frameColor:'#6b2a0a', lensColor:'#3a5030',  lensOpacity:0.52},
  {id:'p6', name:'Red Wayfarer',             shape:'wayfarer',    frameColor:'#cc0000', lensColor:'#100000',  lensOpacity:0.70},
  {id:'p7', name:'Navy Blue Aviator',        shape:'aviator',     frameColor:'#1a1a6e', lensColor:'#000050',  lensOpacity:0.52},
  {id:'p8', name:'Clear Transparent',        shape:'rectangular', frameColor:'#999',    lensColor:'#c0d8f0',  lensOpacity:0.07},
  {id:'p9', name:'Forest Green Round',       shape:'round',       frameColor:'#1a4020', lensColor:'#205828',  lensOpacity:0.46},
  {id:'p10',name:'Rose Gold Cat Eye',        shape:'cat-eye',     frameColor:'#c97480', lensColor:'#a03050',  lensOpacity:0.46},
  {id:'p11',name:'Matte Black Rectangular',  shape:'rectangular', frameColor:'#1a1a1a', lensColor:'#111',     lensOpacity:0.74},
  {id:'p12',name:'Vintage Oval Brown',       shape:'oval',        frameColor:'#5c3a10', lensColor:'#7a5220',  lensOpacity:0.50},
  {id:'p13',name:'Gunmetal Aviator',         shape:'aviator',     frameColor:'#444',    lensColor:'#1a1a1a',  lensOpacity:0.62},
  {id:'p14',name:'Purple Wayfarer',          shape:'wayfarer',    frameColor:'#4a0a6e', lensColor:'#280840',  lensOpacity:0.68},
  {id:'p15',name:'Orange Round',             shape:'round',       frameColor:'#b84000', lensColor:'#801800',  lensOpacity:0.58},
  {id:'p16',name:'White Oval',               shape:'oval',        frameColor:'#d0d0d0', lensColor:'#b0c4d8',  lensOpacity:0.18},
  {id:'p17',name:'Copper Rectangular',       shape:'rectangular', frameColor:'#a04020', lensColor:'#602000',  lensOpacity:0.55},
  {id:'p18',name:'Black Aviator',            shape:'aviator',     frameColor:'#111',    lensColor:'#050505',  lensOpacity:0.75},
  {id:'p19',name:'Light Blue Round',         shape:'round',       frameColor:'#2878b0', lensColor:'#1060a0',  lensOpacity:0.40},
  {id:'p20',name:'Teal Cat Eye',             shape:'cat-eye',     frameColor:'#106060', lensColor:'#084848',  lensOpacity:0.50},
];

function slugToShape(slug:string,frameShape?:string):Glasses['shape']{
  if(frameShape){const f=frameShape.toLowerCase();
    if(f.includes('round')||f.includes('circular'))return'round';
    if(f.includes('aviator')||f.includes('pilot'))return'aviator';
    if(f.includes('cat'))return'cat-eye';
    if(f.includes('wayfarer'))return'wayfarer';
    if(f.includes('oval'))return'oval';}
  const s=slug.toLowerCase();
  if(/aviator|pilot|rb302[456]|rb3689|rb3447|rb3136/.test(s))return'aviator';
  if(/round|rb3532|rb3531|rb2180|circle|lennon/.test(s))return'round';
  if(/wayfarer|rb2140|rb2132|rb4105|rb2185/.test(s))return'wayfarer';
  if(/cat.?eye|butterfly|rb4126/.test(s))return'cat-eye';
  if(/oval/.test(s))return'oval';
  return'rectangular';
}

function productToGlasses(slug:string,d:{name:string;price:number;salePrice?:number;frameShape?:string;tags?:string[]}):Glasses{
  const s=slug.toLowerCase();const shape=slugToShape(slug,d.frameShape);
  const isEye=(d.tags||[]).some(t=>t==='eyeglasses');
  let fc='#111',lc='#050505',lo=isEye?0.05:0.74;
  if(s.includes('gold')||s.includes('golden')){fc='#c8a000';lc='#5a8000';lo=isEye?0.05:0.50;}
  else if(s.includes('silver')||s.includes('chrome')){fc='#a0a0a0';lc='#2a4a90';lo=isEye?0.05:0.42;}
  else if(s.includes('tortoise')||s.includes('havana')||s.includes('brown')){fc='#6b3010';lc='#7a5814';lo=isEye?0.05:0.54;}
  else if(s.includes('transparent')||s.includes('clear')){fc='#c0c0c0';lc='#c0d8f0';lo=0.05;}
  else if(s.includes('blue')){fc='#1a1a7e';lc='#000050';lo=isEye?0.05:0.52;}
  else if(s.includes('green')){fc='#1a4a20';lc='#205828';lo=isEye?0.05:0.48;}
  else if(s.includes('red')){fc='#aa0000';lc='#100000';lo=isEye?0.05:0.70;}
  else if(s.includes('pink')||s.includes('rose')){fc='#cc6080';lc='#a03050';lo=isEye?0.05:0.46;}
  else if(s.includes('grey')||s.includes('gray')){fc='#606060';lc='#202020';lo=isEye?0.05:0.60;}
  return{id:'product',name:d.name,shape,frameColor:fc,lensColor:lc,lensOpacity:lo,price:`Rs ${(d.salePrice??d.price).toLocaleString()}`,productSlug:slug};
}

function hexA(hex:string,a:number):string{
  const r=parseInt(hex.slice(1,3),16)||0,g=parseInt(hex.slice(3,5),16)||0,b=parseInt(hex.slice(5,7),16)||0;
  return`rgba(${r},${g},${b},${Math.min(1,Math.max(0,a))})`;
}
function lighten(hex:string,pct:number):string{
  const r=Math.min(255,parseInt(hex.slice(1,3),16)+Math.round(255*pct));
  const g=Math.min(255,parseInt(hex.slice(3,5),16)+Math.round(255*pct));
  const b=Math.min(255,parseInt(hex.slice(5,7),16)+Math.round(255*pct));
  return`#${r.toString(16).padStart(2,'0')}${g.toString(16).padStart(2,'0')}${b.toString(16).padStart(2,'0')}`;
}

function wToLocal(wx:number,wy:number,mx:number,my:number,ang:number){
  const dx=wx-mx,dy=wy-my,c=Math.cos(-ang),s=Math.sin(-ang);
  return{x:dx*c-dy*s,y:dx*s+dy*c};
}

/* ── Render glasses ───────────────────────────────────
   Uses inner eye corner span as unit.
   span = distance between lm[33] and lm[263].
   Glasses sized to cover ~80% of face width realistically.
──────────────────────────────────────────────────────── */
function renderGlasses(ctx:CanvasRenderingContext2D,pose:Pose,ears:Ears,g:Glasses,W:number,H:number){
  const{x:mx,y:my,scale:span,angle}=pose;

  // Real glasses proportions relative to inner-eye-corner span:
  // inner corner span ≈ 32mm, face ≈ 140mm, glasses ≈ 126mm
  // glasses width / span = 126/32 = 3.94
  const GW=span*3.94;           // total glasses width
  const LW=span*1.55;           // per-lens width
  const LH=Math.max(LW*0.60,14);// lens height = 60% of lens width
  const ft=Math.max(2.5,span*0.14);// frame thickness
  const lCX=-(GW/2-LW/2);       // left lens center x
  const rCX= (GW/2-LW/2);       // right lens center x
  const lY = -LH*0.04;          // very slightly above center

  const earL=wToLocal(ears.lx,ears.ly,mx,my,angle);
  const earR=wToLocal(ears.rx,ears.ry,mx,my,angle);

  ctx.save();
  ctx.translate(mx,my);
  ctx.rotate(angle);

  /* ── Draw lens helper ── */
  function buildLensPath(cx:number,flip:boolean){
    ctx.save();ctx.translate(cx,lY);if(flip)ctx.scale(-1,1);
    ctx.beginPath();
    const hw=LW*0.50,hh=LH*0.50;
    switch(g.shape){
      case'round':ctx.arc(0,0,hw,0,Math.PI*2);break;
      case'oval':ctx.ellipse(0,0,hw,hh,0,0,Math.PI*2);break;
      case'aviator':
        ctx.moveTo(-hw,-hh*0.52);
        ctx.bezierCurveTo(-hw*1.10,hh*0.28,-hw*0.22,hh*1.10,0,hh*1.12);
        ctx.bezierCurveTo(hw*0.22,hh*1.10,hw*1.10,hh*0.28,hw,-hh*0.52);
        ctx.bezierCurveTo(hw*0.55,-hh*1.10,0,-hh*0.96,0,-hh*0.96);
        ctx.bezierCurveTo(-hw*0.55,-hh*1.10,-hw*1.10,-hh*0.52,-hw,-hh*0.52);
        break;
      case'cat-eye':
        ctx.moveTo(-hw,hh*0.42);
        ctx.bezierCurveTo(-hw*1.06,-hh*0.30,-hw*0.16,-hh*0.70,hw*0.06,-hh*0.74);
        ctx.lineTo(hw,-hh*0.90);
        ctx.bezierCurveTo(hw*1.12,-hh*0.28,hw*1.06,hh*0.40,hw,hh*0.42);
        ctx.bezierCurveTo(hw*0.16,hh*0.88,-hw*0.16,hh*0.88,-hw,hh*0.42);
        break;
      case'wayfarer':
        ctx.moveTo(-hw,-hh*0.62);ctx.lineTo(hw,-hh*0.72);
        ctx.bezierCurveTo(hw*1.10,-hh*0.10,hw*1.08,hh*0.56,hw,hh*0.56);
        ctx.lineTo(-hw,hh*0.56);
        ctx.bezierCurveTo(-hw*1.08,hh*0.56,-hw*1.10,-hh*0.10,-hw,-hh*0.62);
        break;
      default:{const r=hh*0.35;
        if(typeof ctx.roundRect==='function')ctx.roundRect(-hw,-hh,LW,LH,r);
        else{ctx.moveTo(-hw+r,-hh);ctx.lineTo(hw-r,-hh);ctx.arcTo(hw,-hh,hw,-hh+r,r);
          ctx.lineTo(hw,hh-r);ctx.arcTo(hw,hh,hw-r,hh,r);
          ctx.lineTo(-hw+r,hh);ctx.arcTo(-hw,hh,-hw,hh-r,r);
          ctx.lineTo(-hw,-hh+r);ctx.arcTo(-hw,-hh,-hw+r,-hh,r);}
        break;}
    }
    ctx.closePath();
  }

  function drawLens(cx:number,flip:boolean){
    buildLensPath(cx,flip);
    // Lens fill gradient (top darker, bottom lighter for realistic tint)
    const grd=ctx.createLinearGradient(0,-LH*0.5,0,LH*0.5);
    grd.addColorStop(0,hexA(g.lensColor,g.lensOpacity*1.20));
    grd.addColorStop(0.45,hexA(g.lensColor,g.lensOpacity));
    grd.addColorStop(1,hexA(g.lensColor,g.lensOpacity*0.80));
    ctx.fillStyle=grd;ctx.fill();

    // Clip for shine effects
    ctx.save();ctx.clip();
    // Top-left shine
    const shine=ctx.createLinearGradient(-LW*0.40,-LH*0.55,LW*0.10,LH*0.10);
    shine.addColorStop(0,'rgba(255,255,255,0.28)');
    shine.addColorStop(0.55,'rgba(255,255,255,0.08)');
    shine.addColorStop(1,'rgba(255,255,255,0)');
    ctx.fillStyle=shine;ctx.fillRect(-LW,-LH,LW*2,LH*2);
    // Bottom shimmer
    const bot=ctx.createLinearGradient(0,LH*0.20,0,LH*0.55);
    bot.addColorStop(0,'rgba(255,255,255,0)');
    bot.addColorStop(1,'rgba(255,255,255,0.06)');
    ctx.fillStyle=bot;ctx.fillRect(-LW,0,LW*2,LH);
    ctx.restore();

    // Frame stroke (double pass for 3D depth)
    const fw=ft;
    ctx.lineWidth=fw+1.5;ctx.strokeStyle=hexA(lighten(g.frameColor,-0.25),0.95);
    ctx.lineJoin='round';ctx.stroke();
    buildLensPath(cx,flip);
    ctx.lineWidth=fw;ctx.strokeStyle=g.frameColor;
    ctx.stroke();
    // Top highlight on frame
    buildLensPath(cx,flip);
    ctx.lineWidth=fw*0.35;ctx.strokeStyle=hexA(lighten(g.frameColor,0.35),0.55);
    ctx.stroke();
    ctx.restore();
  }

  drawLens(lCX,false);
  drawLens(rCX,g.shape==='cat-eye');

  // Nose bridge
  ctx.beginPath();
  const bridgeW=GW-LW*2;// gap between inner lens edges
  const inL=lCX+LW*0.50, inR=rCX-LW*0.50;
  ctx.moveTo(inL,lY);
  ctx.quadraticCurveTo(0,lY-LH*0.22,inR,lY);
  ctx.lineWidth=ft*0.55;ctx.strokeStyle=g.frameColor;ctx.lineCap='round';ctx.stroke();

  // Nose pad dots (subtle)
  if(bridgeW>4){
    ctx.fillStyle=hexA(lighten(g.frameColor,0.15),0.7);
    [[-4, lY+ft],[4, lY+ft]].forEach(([px,py])=>{ctx.beginPath();ctx.arc(px as number,py as number,ft*0.28,0,Math.PI*2);ctx.fill();});
  }

  // Temples: frame edge → ear landmark, with taper
  ctx.lineCap='round';
  const tY=lY+LH*0.03;
  const taper=(progress:number)=>ft*(1-progress*0.35);// taper towards ear
  // Draw temple as series of segments to simulate taper
  function drawTemple(fx:number,fy:number,ex:number,ey:number){
    const steps=6;
    ctx.beginPath();ctx.moveTo(fx,fy);
    for(let i=1;i<=steps;i++){
      const t=i/steps;
      const cpx=(fx+ex)/2,cpy=fy+(ey-fy)*0.3;
      const x=fx*(1-t)*(1-t)+2*cpx*(1-t)*t+ex*t*t;
      const y=fy*(1-t)*(1-t)+2*cpy*(1-t)*t+ey*t*t;
      ctx.lineWidth=taper(t);ctx.strokeStyle=g.frameColor;
      if(i===1){ctx.moveTo(fx,fy);}ctx.lineTo(x,y);ctx.stroke();
      ctx.beginPath();ctx.moveTo(x,y);
    }
  }
  drawTemple(lCX-LW*0.50,tY,earL.x,earL.y);
  drawTemple(rCX+LW*0.50,tY,earR.x,earR.y);

  ctx.restore();
}

/* ── Mini SVG preview ─────────────────────────────────── */
function Preview({g}:{g:Glasses}){
  const lp={fill:g.lensColor,fillOpacity:Math.max(0.20,g.lensOpacity),stroke:g.frameColor,strokeWidth:2.2};
  return(
    <svg width="90" height="44" viewBox="0 0 90 44">
      {g.shape==='round'?(<><circle cx="22" cy="24" r="15" {...lp}/><circle cx="68" cy="24" r="15" {...lp}/></>)
      :g.shape==='oval'?(<><ellipse cx="22" cy="24" rx="15" ry="11" {...lp}/><ellipse cx="68" cy="24" rx="15" ry="11" {...lp}/></>)
      :g.shape==='aviator'?(<><path d="M7,15 Q7,36 22,36 Q37,36 37,15 Q32,6 22,6 Q12,6 7,15Z" {...lp}/><path d="M83,15 Q83,36 68,36 Q53,36 53,15 Q58,6 68,6 Q78,6 83,15Z" {...lp}/></>)
      :g.shape==='cat-eye'?(<><path d="M7,28 Q7,10 20,8 L37,6 Q39,14 37,28 Q29,34 7,28Z" {...lp}/><path d="M83,28 Q83,10 70,8 L53,6 Q51,14 53,28 Q61,34 83,28Z" {...lp}/></>)
      :g.shape==='wayfarer'?(<><path d="M7,12 L37,10 Q39,21 37,30 L7,30 Q5,21 7,12Z" {...lp}/><path d="M53,10 L83,12 Q85,21 83,30 L53,30 Q51,21 53,10Z" {...lp}/></>)
      :(<><rect x="7" y="13" width="30" height="20" rx="5" {...lp}/><rect x="53" y="13" width="30" height="20" rx="5" {...lp}/></>)}
      <path d="M37,19 Q45,16 53,19" fill="none" stroke={g.frameColor} strokeWidth="2"/>
      <line x1="7" y1="19" x2="1" y2="21" stroke={g.frameColor} strokeWidth="1.8" strokeLinecap="round"/>
      <line x1="83" y1="19" x2="89" y2="21" stroke={g.frameColor} strokeWidth="1.8" strokeLinecap="round"/>
    </svg>
  );
}

/* ── MediaPipe loader ─────────────────────────────────── */
let mpOk=false;
function loadMP():Promise<void>{
  return new Promise((res,rej)=>{
    if(mpOk&&(window as any).FaceMesh)return res();
    if(document.querySelector('script[data-mp]')){
      const p=setInterval(()=>{if((window as any).FaceMesh){clearInterval(p);mpOk=true;res();}},100);
      setTimeout(()=>{clearInterval(p);rej(new Error('MP timeout'));},18000);return;
    }
    const s=document.createElement('script');
    s.src='https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/face_mesh.js';
    s.setAttribute('data-mp','1');s.crossOrigin='anonymous';
    s.onload=()=>{const p=setInterval(()=>{if((window as any).FaceMesh){clearInterval(p);mpOk=true;res();}},50);setTimeout(()=>{clearInterval(p);rej(new Error('FaceMesh missing'));},12000);};
    s.onerror=()=>rej(new Error('MP load failed'));
    document.head.appendChild(s);
  });
}

/* ── Main component ──────────────────────────────────── */
function TryOnCore(){
  const sp=useSearchParams();
  const productSlug=sp.get('product')||'';

  const vidRef=useRef<HTMLVideoElement>(null);
  const cvRef =useRef<HTMLCanvasElement>(null);
  const stRef =useRef<MediaStream|null>(null);
  const fmRef =useRef<any>(null);
  const rafRef=useRef<number>(0);
  const poseS =useRef(new PoseSmoother());
  const earS  =useRef(new EarSmoother());
  const selRef=useRef<Glasses>(PRESETS[0]);
  const sendR =useRef(false);

  const [status,  setStatus] =useState<'idle'|'loading'|'running'>('idle');
  const [error,   setError]  =useState('');
  const [faceOn,  setFaceOn] =useState(false);
  const [fps,     setFps]    =useState(0);
  const [glasses, setGlasses]=useState<Glasses[]>(PRESETS);
  const [selected,setSelected]=useState<Glasses>(PRESETS[0]);
  const [product, setProduct]=useState<any>(null);
  const fpsR=useRef({n:0,t:0});

  function pick(g:Glasses){selRef.current=g;setSelected(g);}

  useEffect(()=>{
    if(!productSlug)return;
    fetch(`/api/products/${productSlug}`).then(r=>r.json()).then(d=>{
      if(!d?.slug)return;
      setProduct(d);
      const pg=productToGlasses(productSlug,d);
      setGlasses([pg,...PRESETS]);
      pick(pg);
    }).catch(()=>{});
  },[productSlug]);

  const stop=useCallback(()=>{
    cancelAnimationFrame(rafRef.current);sendR.current=false;
    stRef.current?.getTracks().forEach(t=>t.stop());stRef.current=null;
    try{fmRef.current?.close();}catch{}fmRef.current=null;
    if(vidRef.current)vidRef.current.srcObject=null;
    const ctx=cvRef.current?.getContext('2d');
    if(ctx&&cvRef.current)ctx.clearRect(0,0,cvRef.current.width,cvRef.current.height);
    poseS.current.reset();earS.current.reset();
    setStatus('idle');setFaceOn(false);setFps(0);
  },[]);

  async function start(){
    setStatus('loading');setError('');
    try{
      const st=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:1280},height:{ideal:720},facingMode:'user'}});
      stRef.current=st;const vid=vidRef.current!;vid.srcObject=st;await vid.play();
      await loadMP();
      const FM=(window as any).FaceMesh;
      const fm=new FM({locateFile:(f:string)=>`https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh@0.4.1633559619/${f}`});
      fm.setOptions({maxNumFaces:1,refineLandmarks:true,minDetectionConfidence:0.65,minTrackingConfidence:0.65});

      fm.onResults((r:any)=>{
        sendR.current=false;
        try{
          const cv=cvRef.current,vid2=vidRef.current;if(!cv||!vid2)return;
          const ctx=cv.getContext('2d',{willReadFrequently:false})!;
          if(cv.width!==vid2.videoWidth||cv.height!==vid2.videoHeight){cv.width=vid2.videoWidth;cv.height=vid2.videoHeight;}
          const W=cv.width,H=cv.height;
          // Draw mirrored video
          ctx.save();ctx.scale(-1,1);ctx.translate(-W,0);ctx.drawImage(vid2,0,0,W,H);ctx.restore();

          if(r.multiFaceLandmarks?.[0]){
            setFaceOn(true);
            // Mirror landmarks x
            const lm:Pt[]=r.multiFaceLandmarks[0].map((p:Pt)=>({x:1-p.x,y:p.y,z:p.z}));

            // Use inner eye corners (reliable, always available)
            // lm[33]=left inner corner, lm[263]=right inner corner
            const L=lm[33],R=lm[263];
            const lx=L.x*W,ly=L.y*H,rx=R.x*W,ry=R.y*H;
            const span=Math.hypot(rx-lx,ry-ly);
            // Center between the inner corners = nose bridge
            const cx=(lx+rx)/2,cy=(ly+ry)/2;
            const ang=Math.atan2(ry-ly,rx-lx);

            const pose=poseS.current.smooth({x:cx,y:cy,scale:span,angle:ang});
            const ears=earS.current.smooth(lm,W,H);
            renderGlasses(ctx,pose,ears,selRef.current,W,H);
          }else{
            setFaceOn(false);
          }

          fpsR.current.n++;const now=performance.now();
          if(now-fpsR.current.t>=1000){setFps(Math.round(fpsR.current.n*1000/(now-fpsR.current.t)));fpsR.current.n=0;fpsR.current.t=now;}
        }catch{
          // silently ignore per-frame errors
        }
      });

      fmRef.current=fm;fpsR.current={n:0,t:performance.now()};
      const loop=()=>{rafRef.current=requestAnimationFrame(loop);if(!sendR.current&&vidRef.current?.readyState===4){sendR.current=true;fm.send({image:vidRef.current}).catch(()=>{sendR.current=false;});}};
      loop();setStatus('running');
    }catch(e:any){
      stop();
      if(e?.name==='NotAllowedError')setError('Camera permission denied. Allow camera in browser settings and refresh.');
      else if(e?.message?.includes('MP')||e?.message?.includes('Face'))setError('AI failed to load. Check internet connection and try again.');
      else setError('Camera not accessible. Close other apps using camera.');
    }
  }

  useEffect(()=>()=>{stop();},[stop]);
  const running=status==='running',loading=status==='loading';

  return(
    <div style={{maxWidth:1200,margin:'0 auto',padding:'20px 16px 60px'}}>
      <div style={{textAlign:'center',marginBottom:20}}>
        <h1 style={{fontSize:26,fontWeight:900,color:'rgb(33,37,41)',margin:'0 0 6px'}}>Virtual Try-On</h1>
        <p style={{fontSize:13,color:'#888',margin:0}}>Real-time AI face tracking — glasses lock to your face</p>
      </div>

      <div style={{display:'grid',gridTemplateColumns:'1fr 280px',gap:18}}>
        {/* Camera */}
        <div>
          <div style={{position:'relative',background:'#0d0d0d',borderRadius:12,overflow:'hidden',aspectRatio:'4/3',boxShadow:'0 4px 30px rgba(0,0,0,0.25)'}}>
            <video ref={vidRef} style={{display:'none'}} playsInline muted/>
            <canvas ref={cvRef} style={{width:'100%',height:'100%',objectFit:'cover',display:running?'block':'none'}}/>

            {!running&&!loading&&(
              <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:14,padding:24,color:'#fff'}}>
                {product?.images?.[0]&&<img src={product.images[0]} alt={product.name} style={{maxHeight:130,maxWidth:'52%',objectFit:'contain',borderRadius:8,opacity:0.90}}/>}
                <div style={{width:68,height:68,borderRadius:'50%',background:'rgba(255,255,255,0.10)',border:'2px solid rgba(255,255,255,0.25)',display:'flex',alignItems:'center',justifyContent:'center'}}>
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
                </div>
                <div style={{textAlign:'center'}}>
                  <p style={{fontSize:17,fontWeight:700,margin:'0 0 5px'}}>Start Camera to Try On Glasses</p>
                  <p style={{fontSize:12,color:'rgba(255,255,255,0.5)',margin:0}}>Private — camera stays on your device only</p>
                </div>
              </div>
            )}

            {loading&&(
              <div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:16}}>
                <div style={{position:'relative',width:58,height:58}}>
                  <div style={{position:'absolute',inset:0,border:'3px solid rgba(255,255,255,0.15)',borderTopColor:'#ba252f',borderRadius:'50%',animation:'spin 0.8s linear infinite'}}/>
                  <div style={{position:'absolute',inset:6,border:'3px solid rgba(255,255,255,0.10)',borderTopColor:'rgba(186,37,47,0.55)',borderRadius:'50%',animation:'spin 1.3s linear infinite reverse'}}/>
                </div>
                <p style={{color:'rgba(255,255,255,0.85)',fontSize:14,margin:0,fontWeight:600}}>Loading AI Face Detection...</p>
                <p style={{color:'rgba(255,255,255,0.40)',fontSize:11,margin:0}}>First load may take 5–10 seconds</p>
              </div>
            )}

            {running&&(<>
              <div style={{position:'absolute',top:10,left:10,display:'flex',gap:6}}>
                <span style={{background:faceOn?'rgba(22,163,74,0.90)':'rgba(245,158,11,0.90)',color:'#fff',fontSize:11,fontWeight:700,padding:'4px 10px',borderRadius:20,display:'flex',alignItems:'center',gap:5,backdropFilter:'blur(4px)'}}>
                  <span style={{width:6,height:6,borderRadius:'50%',background:'#fff',display:'inline-block',animation:faceOn?'blink 1.2s infinite':'none'}}/>
                  {faceOn?'Face Locked ✓':'Scanning...'}
                </span>
                {fps>0&&<span style={{background:'rgba(0,0,0,0.55)',color:'#fff',fontSize:10,fontWeight:700,padding:'4px 8px',borderRadius:20,backdropFilter:'blur(4px)'}}>{fps} FPS</span>}
              </div>
              <div style={{position:'absolute',bottom:10,left:10,background:'rgba(0,0,0,0.55)',color:'#fff',fontSize:11,padding:'3px 10px',borderRadius:16,backdropFilter:'blur(4px)'}}>{selected.name}</div>
            </>)}
          </div>

          <div style={{display:'flex',gap:10,marginTop:12,justifyContent:'center'}}>
            {!running?(
              <button onClick={start} disabled={loading} style={{background:loading?'#888':'#ba252f',color:'#fff',border:'none',padding:'12px 40px',borderRadius:4,fontSize:14,fontWeight:700,cursor:loading?'not-allowed':'pointer',fontFamily:'inherit',display:'flex',alignItems:'center',gap:8}}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2"><path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
                {loading?'Loading AI...':'Start Camera'}
              </button>
            ):(
              <button onClick={stop} style={{background:'#dc2626',color:'#fff',border:'none',padding:'12px 40px',borderRadius:4,fontSize:14,fontWeight:700,cursor:'pointer',fontFamily:'inherit',display:'flex',alignItems:'center',gap:8}}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>
                Stop Camera
              </button>
            )}
          </div>

          {error&&<div style={{marginTop:10,padding:'10px 14px',background:'#fef2f2',border:'1px solid #fecaca',borderRadius:6,fontSize:12,color:'#dc2626',textAlign:'center',lineHeight:1.5}}>{error}</div>}

          <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:8,marginTop:14}}>
            {[['1','Allow Camera','Click "Allow" when prompted'],['2','Face Camera','Position face in center'],['3','Choose Frame','Tap any style on right']].map(([n,t,s])=>(
              <div key={n} style={{background:'#f9f9f9',borderRadius:8,padding:'10px 8px',textAlign:'center',border:'1px solid #f0f0f0'}}>
                <div style={{width:26,height:26,background:'#ba252f',color:'#fff',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:12,fontWeight:700,margin:'0 auto 6px'}}>{n}</div>
                <p style={{fontSize:11,fontWeight:700,margin:'0 0 2px',color:'rgb(33,37,41)'}}>{t}</p>
                <p style={{fontSize:10,color:'#aaa',margin:0,lineHeight:1.4}}>{s}</p>
              </div>
            ))}
          </div>
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes blink{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>
        </div>

        {/* Selector */}
        <div>
          {product&&(
            <div style={{background:'#fff8f8',border:'2px solid #ffe0e0',borderRadius:10,padding:12,marginBottom:12,textAlign:'center'}}>
              {product.images?.[0]&&<img src={product.images[0]} alt={product.name} style={{maxWidth:'100%',maxHeight:80,objectFit:'contain',marginBottom:8}} onError={e=>{(e.currentTarget as HTMLImageElement).style.display='none';}}/>}
              <p style={{fontSize:11,fontWeight:700,color:'rgb(33,37,41)',margin:'0 0 2px',textTransform:'uppercase',lineHeight:1.2}}>{product.name}</p>
              <p style={{fontSize:13,fontWeight:900,color:'#ba252f',margin:'0 0 8px'}}>Rs {(product.salePrice??product.price).toLocaleString()}</p>
              <Link href={`/product/${productSlug}`} style={{display:'inline-block',background:'#ba252f',color:'#fff',fontSize:11,fontWeight:700,padding:'5px 14px',borderRadius:4,textDecoration:'none'}}>Buy This Pair →</Link>
            </div>
          )}
          <p style={{fontSize:10,fontWeight:700,color:'#bbb',textTransform:'uppercase',letterSpacing:1,marginBottom:8}}>{glasses.length} Styles</p>
          <div style={{display:'flex',flexDirection:'column',gap:4,maxHeight:running?480:520,overflowY:'auto',paddingRight:2}}>
            {glasses.map(g=>{
              const active=selected.id===g.id;
              return(
                <button key={g.id} onClick={()=>pick(g)}
                  style={{display:'flex',alignItems:'center',gap:8,padding:'7px 8px',border:`2px solid ${active?'#ba252f':'#ebebeb'}`,borderRadius:8,background:active?'#fff5f5':'#fff',cursor:'pointer',textAlign:'left',width:'100%',fontFamily:'inherit',transition:'all 0.12s'}}>
                  <div style={{flexShrink:0,background:'#f6f6f6',borderRadius:6,padding:'2px 4px'}}><Preview g={g}/></div>
                  <div style={{flex:1,minWidth:0}}>
                    <p style={{fontSize:11,fontWeight:600,margin:0,color:active?'#ba252f':'rgb(33,37,41)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',lineHeight:1.3}}>{g.name}</p>
                    {g.price&&<p style={{fontSize:10,color:'#ba252f',fontWeight:700,margin:'1px 0 0'}}>{g.price}</p>}
                    {g.productSlug&&<Link href={`/product/${g.productSlug}`} onClick={e=>e.stopPropagation()} style={{fontSize:9,color:'#bbb',textDecoration:'underline'}}>View product</Link>}
                  </div>
                  {active&&<span style={{flexShrink:0,width:18,height:18,background:'#ba252f',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center'}}><svg width="9" height="9" viewBox="0 0 9 9"><path d="M1.5 4.5l2 2.2 4-4.5" stroke="#fff" strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg></span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VirtualTryOn({preselectedGlasses:_}:{preselectedGlasses?:unknown[]}){
  return(
    <Suspense fallback={<div style={{textAlign:'center',padding:80,color:'#aaa',fontSize:14}}>Loading Virtual Try-On...</div>}>
      <TryOnCore/>
    </Suspense>
  );
}
