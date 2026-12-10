export const TEMPLATES = [
  {id:'forest', name:'Лесной странник', model:'classic', outfit:'explorer', pattern:'none', palette:{skin:'#cda27c',hair:'#48392c',eyes:'#94d9b2',primary:'#315a44',secondary:'#263b32',accent:'#d9b76b'}, details:[]},
  {id:'space', name:'Космический курьер', model:'classic', outfit:'astronaut', pattern:'stars', palette:{skin:'#dcb18b',hair:'#32334a',eyes:'#84f1de',primary:'#dadfe3',secondary:'#31374f',accent:'#a6e9bb'}, details:[]},
  {id:'ice', name:'Ледяной самурай', model:'classic', outfit:'armor', pattern:'stripes', palette:{skin:'#cca991',hair:'#d8ebef',eyes:'#a9ecff',primary:'#233e57',secondary:'#152a3a',accent:'#80d9ee'}, details:[]},
  {id:'hoodie', name:'На своей волне', model:'classic', outfit:'hoodie', pattern:'checker', palette:{skin:'#b5856d',hair:'#292331',eyes:'#d9f6b6',primary:'#8e75ad',secondary:'#282832',accent:'#d0ed94'}, details:[]}
];
export const PALETTE_KEYS=['skin','hair','eyes','primary','secondary','accent'];
export const PARTS=['head','body','rightArm','leftArm','rightLeg','leftLeg'];
export const FACES=['front','back','right','left','top','bottom'];
const hex=/^#[0-9a-f]{6}$/i;
export function validateSpec(s){
 if(!s||typeof s!=='object'||!['classic','slim'].includes(s.model)||!['explorer','astronaut','armor','hoodie','custom'].includes(s.outfit)||!['none','stripes','checker','stars'].includes(s.pattern))throw Error('Неверные параметры скина');
 if(typeof s.name!=='string'||s.name.length>100)throw Error('Неверное имя скина');
 for(const k of PALETTE_KEYS)if(!hex.test(s.palette?.[k]))throw Error('Неверный цвет');
 if(!Array.isArray(s.details)||s.details.length>100)throw Error('Слишком много деталей');
 for(const d of s.details)if(!PARTS.includes(d.part)||!FACES.includes(d.face)||![d.x,d.y,d.w,d.h].every(Number.isInteger)||d.x<0||d.y<0||d.w<1||d.h<1||d.x>15||d.y>15||d.w>16||d.h>16||!hex.test(d.color))throw Error('Неверная деталь скина');
 return s;
}
export function layout(model='classic'){
 const a=model==='slim'?3:4;
 const box=(x,y,w,h,d)=>({front:[x+d,y+d,w,h],back:[x+2*d+w,y+d,w,h],right:[x,y+d,d,h],left:[x+d+w,y+d,d,h],top:[x+d,y,w,d],bottom:[x+d+w,y,w,d]});
 return {head:box(0,0,8,8,8),body:box(16,16,8,12,4),rightArm:box(40,16,a,12,4),leftArm:box(32,48,a,12,4),rightLeg:box(0,16,4,12,4),leftLeg:box(16,48,4,12,4)};
}
const rgb=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
function tint(c,n){return '#'+rgb(c).map(x=>Math.max(0,Math.min(255,x+n)).toString(16).padStart(2,'0')).join('');}
export function renderSkin(spec){
 validateSpec(spec);const pixels=new Uint8ClampedArray(64*64*4),uv=layout(spec.model),p=spec.palette;
 const rect=(x,y,w,h,c)=>{const a=rgb(c);for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(i<0||j<0||i>=64||j>=64)continue;const n=(j*64+i)*4;pixels.set([...a,255],n);}};
 for(const part of PARTS)for(const face of FACES){
  const [x,y,w,h]=uv[part][face],head=part==='head',leg=part.includes('Leg'),arm=part.includes('Arm');
  const base=head?p.skin:leg?p.secondary:p.primary;rect(x,y,w,h,base);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++)if((i*3+j*5)%13===0)rect(x+i,y+j,1,1,tint(base,-8));
  if(head){
   if(face==='top'||face==='back')rect(x,y,w,h,p.hair);
   if(['front','left','right'].includes(face)){rect(x,y,w,2,p.hair);if(face!=='front')rect(x,y,w-1,4,p.hair);}
   if(face==='front'){
    rect(x+1,y+4,2,1,'#eee9df');rect(x+5,y+4,2,1,'#eee9df');rect(x+2,y+4,1,1,p.eyes);rect(x+5,y+4,1,1,p.eyes);rect(x+3,y+6,2,1,tint(p.skin,-34));
    if(spec.outfit==='astronaut'){rect(x,y,w,2,p.secondary);rect(x,y+2,1,5,p.secondary);rect(x+7,y+2,1,5,p.secondary);rect(x+1,y+7,6,1,p.secondary);rect(x+1,y+2,6,1,p.accent);}
    if(spec.outfit==='armor'){rect(x,y,8,2,p.secondary);rect(x+3,y,2,2,p.accent);rect(x,y+6,8,2,p.secondary);}
   }
  }else if(leg){rect(x,y+h-3,w,3,tint(p.secondary,-15));rect(x,y+h-3,w,1,p.accent);if(face==='front')rect(x+1,y,1,7,tint(p.secondary,15));}
  else{
   rect(x,y+h-2,w,2,p.secondary);
   if(arm){rect(x,y+h-3,w,3,p.skin);rect(x,y+2,w,2,p.accent);}
   if(!arm&&face==='front'){
    if(spec.outfit==='hoodie'){rect(x+3,y,2,8,p.secondary);rect(x+1,y+7,6,2,tint(p.primary,-18));rect(x+1,y+1,1,4,p.accent);rect(x+6,y+1,1,4,p.accent);}
    if(spec.outfit==='explorer'){rect(x+1,y,1,10,p.secondary);rect(x+6,y,1,10,p.secondary);rect(x,y+8,w,1,p.accent);rect(x+3,y+8,2,2,p.accent);rect(x+2,y+2,4,4,tint(p.primary,14));}
    if(spec.outfit==='astronaut'){rect(x+1,y+2,6,5,p.secondary);rect(x+2,y+3,4,1,p.accent);rect(x+2,y+5,1,1,'#ed9e80');rect(x+4,y+5,1,1,p.accent);}
    if(spec.outfit==='armor'){for(let k=1;k<9;k+=3){rect(x+1,y+k,6,1,p.accent);rect(x+2,y+k+1,4,1,tint(p.primary,16));}}
   }
   if(!arm&&face==='back'&&spec.outfit==='explorer'){rect(x+1,y+2,6,7,p.secondary);rect(x+2,y+3,4,4,tint(p.secondary,18));rect(x+3,y+6,2,1,p.accent);}
   if(spec.pattern==='stripes'&&face!=='top'&&face!=='bottom')rect(x,y+5,w,1,p.accent);
   if(spec.pattern==='checker'&&face==='front')for(let j=3;j<7;j++)for(let i=1;i<w-1;i++)if((i+j)%2===0)rect(x+i,y+j,1,1,p.accent);
   if(spec.pattern==='stars'&&face==='back'&&!arm){rect(x+3,y+3,1,5,p.accent);rect(x+1,y+5,5,1,p.accent);}
  }
 }
 for(const d of spec.details){const [x,y,w,h]=uv[d.part][d.face];if(d.x<w&&d.y<h)rect(x+d.x,y+d.y,Math.min(d.w,w-d.x),Math.min(d.h,h-d.y),d.color);}
 return pixels;
}
export function uvChecks(spec,pixels){
 let opaque=true;for(const faces of Object.values(layout(spec.model)))for(const [x,y,w,h]of Object.values(faces))for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(pixels[(j*64+i)*4+3]!==255)opaque=false;
 return {dimensions:'64 × 64',baseOpaque:opaque,model:spec.model};
}
