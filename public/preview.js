import {layout} from './skin.js';
export function skinCanvas(pixels){const c=document.createElement('canvas');c.width=c.height=64;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(pixels),64,64),0,0);return c;}
export function createPreview(canvas){
 const ctx=canvas.getContext('2d');let skin=null,model='classic',angle=-.38,drag=false,prev=0;let texture=null;
 function draw(){
  const w=canvas.clientWidth||480,h=canvas.clientHeight||410,dpr=window.devicePixelRatio||1;canvas.width=w*dpr;canvas.height=h*dpr;ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);if(!skin)return;
  const scale=Math.min(w/27,h/39),cx=w/2,cy=h/2+scale*1.5,tilt=-.12;
  function project(v){let[x,y,z]=v;let a=x*Math.cos(angle)+z*Math.sin(angle),b=-x*Math.sin(angle)+z*Math.cos(angle);return[cx+a*scale,cy+(y*Math.cos(tilt)-b*Math.sin(tilt))*scale,b*Math.cos(tilt)+y*Math.sin(tilt)];}
  const a=model==='slim'?3:4;
  const boxes=[['head',-4,-16,-4,8,8,8],['body',-4,-8,-2,8,12,4],['rightArm',-4-a,-8,-2,a,12,4],['leftArm',4,-8,-2,a,12,4],['rightLeg',-4,4,-2,4,12,4],['leftLeg',0,4,-2,4,12,4]];
  const uv=layout(model),faces=[];
  for(const [part,x,y,z,bw,bh,bd]of boxes){
   const verts=[[x,y,z],[x+bw,y,z],[x+bw,y+bh,z],[x,y+bh,z],[x,y,z+bd],[x+bw,y,z+bd],[x+bw,y+bh,z+bd],[x,y+bh,z+bd]];
   const maps={front:[4,5,6,7],back:[1,0,3,2],right:[0,4,7,3],left:[5,1,2,6],top:[0,1,5,4],bottom:[7,6,2,3]};
   for(const [face,ids]of Object.entries(maps)){const ps=ids.map(i=>project(verts[i]));const cross=(ps[1][0]-ps[0][0])*(ps[3][1]-ps[0][1])-(ps[1][1]-ps[0][1])*(ps[3][0]-ps[0][0]);if(cross<=0)continue;faces.push({ps,rect:uv[part][face],z:ps.reduce((s,p)=>s+p[2],0)/4,face});}
  }
  ctx.fillStyle='rgba(0,0,0,.24)';ctx.beginPath();ctx.ellipse(cx,cy+scale*17,scale*9,scale*1.5,0,0,Math.PI*2);ctx.fill();
  for(const f of faces.sort((a,b)=>a.z-b.z)){
   const [sx,sy,sw,sh]=f.rect,[p0,p1,,p3]=f.ps;ctx.save();ctx.beginPath();f.ps.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.clip();ctx.transform((p1[0]-p0[0])/sw,(p1[1]-p0[1])/sw,(p3[0]-p0[0])/sh,(p3[1]-p0[1])/sh,p0[0],p0[1]);ctx.imageSmoothingEnabled=false;ctx.drawImage(texture,sx,sy,sw,sh,0,0,sw,sh);ctx.fillStyle=f.face==='top'?'rgba(255,255,255,.07)':f.face==='front'?'rgba(0,0,0,0)':'rgba(0,0,0,.17)';ctx.fillRect(0,0,sw,sh);ctx.restore();
  }
 }
 canvas.addEventListener('pointerdown',e=>{drag=true;prev=e.clientX;canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(drag){angle+=(e.clientX-prev)*.013;prev=e.clientX;draw();}});canvas.addEventListener('pointerup',()=>drag=false);canvas.addEventListener('pointercancel',()=>drag=false);
 new ResizeObserver(draw).observe(canvas);
 return {set(p,m){skin=p;model=m;texture=skinCanvas(p);draw();},rotate(back){angle=back?Math.PI-.38:-.38;draw();}};
}
