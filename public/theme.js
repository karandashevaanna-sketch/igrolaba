const settingsKey='igrolaba.appearance.v1';
const media=window.matchMedia('(prefers-reduced-motion: reduce)');
let prefs={theme:'lime',motion:!media.matches};try{const saved=JSON.parse(localStorage.getItem(settingsKey)||'null');if(saved){if(['lime','ice','peach'].includes(saved.theme))prefs.theme=saved.theme;if(typeof saved.motion==='boolean')prefs.motion=saved.motion;}}catch{}
let orbitContext=null;
const save=()=>{try{localStorage.setItem(settingsKey,JSON.stringify(prefs));}catch{}};
function theme(){document.body.classList.remove('theme-ice','theme-peach');if(prefs.theme!=='lime')document.body.classList.add('theme-'+prefs.theme);document.querySelectorAll('[data-ui-theme]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.uiTheme===prefs.theme)));}
function motion(){
 const enabled=prefs.motion&&!media.matches;
 document.body.classList.toggle('motion-off',!enabled);const button=document.querySelector('#motion-toggle');button.setAttribute('aria-pressed',String(enabled));button.title=media.matches?'Движение отключено в настройках устройства':'Включить или выключить анимации';document.querySelector('#motion-label').textContent=enabled?'В движении':'Без анимаций';
 orbitContext?.revert();orbitContext=null;
 if(enabled&&!document.hidden&&window.gsap){orbitContext=window.gsap.context(()=>{window.gsap.to('.orb-universe .orb',{y:-8,rotation:6,duration:3,repeat:-1,yoyo:true,ease:'sine.inOut'});window.gsap.to('.orb-small',{y:-2,rotation:3,duration:2.8,repeat:-1,yoyo:true,ease:'sine.inOut'});});}
}
document.querySelectorAll('[data-ui-theme]').forEach(b=>b.addEventListener('click',()=>{prefs.theme=b.dataset.uiTheme;theme();save();}));
document.querySelector('#motion-toggle').addEventListener('click',()=>{prefs.motion=!prefs.motion;motion();save();});media.addEventListener('change',motion);document.addEventListener('visibilitychange',motion);
const messages=document.querySelector('#messages');const observer=new MutationObserver(()=>{document.body.classList.toggle('agent-busy',!!messages.querySelector('.pending'));if(!prefs.motion||media.matches||document.hidden||!window.gsap)return;const last=messages.lastElementChild;if(last?.getClientRects().length)window.gsap.fromTo(last,{y:10,opacity:0,scale:.98},{y:0,opacity:1,scale:1,duration:.38,ease:'power3.out',overwrite:true,clearProps:'opacity,transform'});});observer.observe(messages,{childList:true});
window.addEventListener('pagehide',()=>{observer.disconnect();orbitContext?.revert();window.gsap?.killTweensOf('#messages .message');},{once:true});
theme();motion();
