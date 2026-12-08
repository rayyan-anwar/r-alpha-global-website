"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type EffectMode = "sparkle" | "bubbles" | "confetti" | "stars" | "hearts" | "fireflies" | "petals" | "snow" | "ripple" | "orbs" | "comets" | "dust" | "neon" | "off";
type Particle = { x:number; y:number; vx:number; vy:number; life:number; size:number; rotation:number; spin:number };

const modes: { value: EffectMode; label: string }[] = [
  { value:"sparkle", label:"Sparkles" },
  { value:"bubbles", label:"Bubbles" },
  { value:"confetti", label:"Confetti" },
  { value:"stars", label:"Star burst" },
  { value:"hearts", label:"Hearts" },
  { value:"fireflies", label:"Fireflies" },
  { value:"petals", label:"Petals" },
  { value:"snow", label:"Snowfall" },
  { value:"ripple", label:"Ripple rings" },
  { value:"orbs", label:"Glow orbs" },
  { value:"comets", label:"Comet trails" },
  { value:"dust", label:"Ambient dust" },
  { value:"neon", label:"Neon pulse" },
  { value:"off", label:"Off" },
];

export default function InteractionSprinkles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode,setMode] = useState<EffectMode>("sparkle");
  const [effectColour,setEffectColour] = useState("#c8a96a");
  const [effectGradient,setEffectGradient] = useState(false);
  const [effectGradientEnd,setEffectGradientEnd] = useState("#7c9cff");
  const [effectSize,setEffectSize] = useState(100);
  const pathname = usePathname();

  useEffect(() => {
    const saved = window.localStorage.getItem("ralpha-page-effect") as EffectMode | null;
    if (modes.some((item) => item.value === saved)) setMode(saved!);
    const onEffectChange = (event: Event) => {
      const next = (event as CustomEvent<EffectMode>).detail;
      if (modes.some((item) => item.value === next)) setMode(next);
    };
    window.addEventListener("ralpha-effect-change", onEffectChange);
    const savedColour = window.localStorage.getItem("ralpha-effect-colour");
    if (savedColour && /^#[0-9a-fA-F]{6}$/.test(savedColour)) setEffectColour(savedColour);
    const savedGradient = window.localStorage.getItem("ralpha-effect-gradient") === "on";
    setEffectGradient(savedGradient);
    const savedGradientEnd = window.localStorage.getItem("ralpha-effect-gradient-end");
    if (savedGradientEnd && /^#[0-9a-fA-F]{6}$/.test(savedGradientEnd)) setEffectGradientEnd(savedGradientEnd);
    const savedSize = Number(window.localStorage.getItem("ralpha-effect-size"));
    if (Number.isFinite(savedSize) && savedSize >= 50 && savedSize <= 250) setEffectSize(savedSize);
    const onAppearanceChange = (event: Event) => {
      const detail = (event as CustomEvent<{ colour: string; gradient?: boolean; gradientEnd?: string; size: number }>).detail;
      if (detail && /^#[0-9a-fA-F]{6}$/.test(detail.colour)) setEffectColour(detail.colour);
      if (detail && typeof detail.gradient === "boolean") setEffectGradient(detail.gradient);
      if (detail?.gradientEnd && /^#[0-9a-fA-F]{6}$/.test(detail.gradientEnd)) setEffectGradientEnd(detail.gradientEnd);
      if (detail && Number.isFinite(detail.size) && detail.size >= 50 && detail.size <= 200) setEffectSize(detail.size);
    };
    window.addEventListener("ralpha-effect-settings-change", onAppearanceChange);
    return () => { window.removeEventListener("ralpha-effect-change", onEffectChange); window.removeEventListener("ralpha-effect-settings-change", onAppearanceChange); };
  }, []);

  useEffect(() => {
    const canvas=canvasRef.current;
    const page=document.getElementById("main-content");
    const ctx=canvas?.getContext("2d");
    if(!canvas || !page || !ctx) return;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    let width=window.innerWidth, height=window.innerHeight, frame=0, lastTouchAt=0, lastTouchX=0, lastTouchY=0, lastWheelAt=0;
    const particles:Particle[]=[];
    const maxParticles=125;
    const resize=()=>{ width=window.innerWidth;height=window.innerHeight;const dpr=Math.min(window.devicePixelRatio||1,1.5);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0); };
    const isInsidePage=(target:EventTarget|null)=>target instanceof Node && page.contains(target) && !(target instanceof Element && target.closest(".interaction-effect-picker"));
    const add=(x:number,y:number,count:number,power:number)=>{
      if(mode==="off"||reduced.matches)return;
      for(let i=0;i<count&&particles.length<maxParticles;i++){
        const angle=(Math.PI*2*i)/count+Math.random()*.45,speed=power*(.45+Math.random()*.8);
        particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-(mode==="bubbles"||mode==="fireflies"||mode==="snow"?.9:.35),life:mode==="bubbles"||mode==="fireflies"||mode==="snow"?1.35+Math.random()*.55:.75+Math.random()*.5,size:(2+Math.random()*3.2)*(effectSize/100),rotation:Math.random()*Math.PI,spin:(Math.random()-.5)*.16});
      }
      if(particles.length && !frame) frame=window.requestAnimationFrame(render);
    };
    const onDown=(e:PointerEvent)=>{if(!isInsidePage(e.target)||(e.pointerType==="mouse"&&e.button!==0))return;add(e.clientX,e.clientY,mode==="confetti"?19:mode==="hearts"?8:12,mode==="bubbles"?1.3:2.1);if(e.pointerType==="touch"){lastTouchAt=performance.now();lastTouchX=e.clientX;lastTouchY=e.clientY;}};
    const onMove=(e:PointerEvent)=>{if(e.pointerType!=="touch"||!isInsidePage(e.target))return;const now=performance.now(),dx=e.clientX-lastTouchX,dy=e.clientY-lastTouchY;if(now-lastTouchAt<75||dx*dx+dy*dy<625)return;add(e.clientX,e.clientY,mode==="confetti"?4:3,.85);lastTouchAt=now;lastTouchX=e.clientX;lastTouchY=e.clientY;};
    const onWheel=(e:WheelEvent)=>{if(!isInsidePage(e.target)||Math.abs(e.deltaY)<8)return;const now=performance.now();if(now-lastWheelAt<90)return;lastWheelAt=now;const target=e.target as Element,rect=target.getBoundingClientRect();add(e.clientX||Math.min(Math.max(rect.left+rect.width/2,0),width),e.clientY||Math.min(Math.max(rect.top+rect.height/2,0),height),2,.6);};
    const drawHeart=(x:number,y:number,size:number)=>{ctx.beginPath();ctx.moveTo(x,y+size*.35);ctx.bezierCurveTo(x-size*1.3,y-size*.35,x-size*.65,y-size*1.25,x,y-size*.55);ctx.bezierCurveTo(x+size*.65,y-size*1.25,x+size*1.3,y-size*.35,x,y+size*.35);ctx.fill();};
    const drawStar=(x:number,y:number,size:number)=>{ctx.beginPath();for(let j=0;j<8;j++){const a=(Math.PI/4)*j-Math.PI/2,r=j%2===0?size*1.8:size*.35;const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(j===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);}ctx.closePath();ctx.fill();};
    const render=()=>{
      ctx.clearRect(0,0,width,height);
      for(let i=particles.length-1;i>=0;i--){
        const p=particles[i];p.x+=p.vx;p.y+=p.vy;p.vy+=(mode==="bubbles"||mode==="fireflies"?-.012:mode==="snow"?.012:.035);p.vx*=.985;p.vy*=.99;p.rotation+=p.spin;p.life-=mode==="bubbles"||mode==="fireflies"?.012:.018;
        if(p.life<=0){particles.splice(i,1);continue;}
        const a=Math.min(1,p.life*1.45);ctx.save();ctx.globalAlpha=a;const particlePaint = effectGradient ? ctx.createLinearGradient(p.x-p.size,p.y-p.size,p.x+p.size,p.y+p.size) : null;
        if (particlePaint) { particlePaint.addColorStop(0,effectColour); particlePaint.addColorStop(1,effectGradientEnd); }
        ctx.fillStyle=particlePaint || effectColour;ctx.strokeStyle=ctx.fillStyle;ctx.shadowColor=effectGradient ? effectGradientEnd : effectColour;ctx.shadowBlur=mode==="fireflies"?18:mode==="sparkle"?11:6;
        if(mode==="bubbles"){ctx.beginPath();ctx.lineWidth=1.3;ctx.arc(p.x,p.y,p.size*a*1.8,0,Math.PI*2);ctx.stroke();}
        else if(mode==="ripple"){ctx.beginPath();ctx.lineWidth=1.5;ctx.arc(p.x,p.y,p.size*(2.5+(1.5-p.life)*9),0,Math.PI*2);ctx.stroke();}
        else if(mode==="comets"){ctx.beginPath();ctx.lineWidth=Math.max(1,p.size*a);ctx.lineCap="round";ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*5,p.y-p.vy*5);ctx.stroke();}
        else if(mode==="neon"){ctx.beginPath();ctx.lineWidth=1.5;ctx.arc(p.x,p.y,p.size*a*2.4,0,Math.PI*2);ctx.stroke();}
        else if(mode==="dust"){ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.8,p.size*a*.45),0,Math.PI*2);ctx.fill();}
        else if(mode==="confetti"||mode==="petals"){ctx.translate(p.x,p.y);ctx.rotate(p.rotation);ctx.beginPath();ctx.ellipse(0,0,mode==="petals"?p.size*.65:p.size,p.size*(mode==="petals"?1.7:.48),0,0,Math.PI*2);ctx.fill();}
        else if(mode==="hearts"){drawHeart(p.x,p.y,p.size*a);}
        else if(mode==="stars"||mode==="sparkle"){if(mode==="stars")drawStar(p.x,p.y,p.size*a);else{ctx.beginPath();ctx.arc(p.x,p.y,p.size*a,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.moveTo(p.x-p.size*2,p.y);ctx.lineTo(p.x+p.size*2,p.y);ctx.moveTo(p.x,p.y-p.size*2);ctx.lineTo(p.x,p.y+p.size*2);ctx.lineWidth=.8;ctx.stroke();}}
        else {ctx.beginPath();ctx.arc(p.x,p.y,p.size*a*(mode==="fireflies"||mode==="orbs"?2:mode==="snow"?1.5:1),0,Math.PI*2);ctx.fill();}
        ctx.restore();
      }
      frame=particles.length?window.requestAnimationFrame(render):0;
    };
    resize();
    window.addEventListener("resize",resize,{passive:true});window.addEventListener("pointerdown",onDown,{passive:true});window.addEventListener("pointermove",onMove,{passive:true});window.addEventListener("wheel",onWheel,{passive:true});
    return()=>{window.cancelAnimationFrame(frame);window.removeEventListener("resize",resize);window.removeEventListener("pointerdown",onDown);window.removeEventListener("pointermove",onMove);window.removeEventListener("wheel",onWheel);particles.length=0;};
  },[mode,pathname,effectColour,effectGradient,effectGradientEnd,effectSize]);

  return <><canvas ref={canvasRef} className="interaction-sprinkles" aria-hidden="true"/><label className="interaction-effect-picker"><span>Page effect</span><select value={mode} onChange={e=>setMode(e.target.value as EffectMode)} aria-label="Choose page interaction effect">{modes.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select></label></>;
}
