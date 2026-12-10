// Uncompressed ZIP writer. Works offline; no external dependency or executable code.
const enc=new TextEncoder();
const crcTable=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
export function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return(c^0xffffffff)>>>0;}
export function zipFiles(files){
 const locals=[],centrals=[];let offset=0;
 for(const [name,value]of Object.entries(files)){
  if(name.includes('..')||name.startsWith('/'))throw Error('Неверный путь в архиве');
  const filename=enc.encode(name),data=typeof value==='string'?enc.encode(value):value,crc=crc32(data);
  const local=new Uint8Array(30+filename.length+data.length),v=new DataView(local.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,33,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,filename.length,true);local.set(filename,30);local.set(data,30+filename.length);
  const central=new Uint8Array(46+filename.length),c=new DataView(central.buffer);c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x800,true);c.setUint16(14,33,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,filename.length,true);c.setUint32(42,offset,true);central.set(filename,46);locals.push(local);centrals.push(central);offset+=local.length;
 }
 const end=new Uint8Array(22),v=new DataView(end.buffer),centralSize=centrals.reduce((s,c)=>s+c.length,0);v.setUint32(0,0x06054b50,true);v.setUint16(8,centrals.length,true);v.setUint16(10,centrals.length,true);v.setUint32(12,centralSize,true);v.setUint32(16,offset,true);
 const all=new Uint8Array(offset+centralSize+22);let p=0;for(const c of [...locals,...centrals,end]){all.set(c,p);p+=c.length;}return all;
}
export function validateDialogues(d){
 if(!d||!['Abigail','Linus','Wizard'].includes(d.npc)||!['monday','tuesday','wednesday'].every(k=>typeof d[k]==='string'&&d[k].trim().length>0&&d[k].length<2000))throw Error('Неверный формат диалогов');return d;
}
export function dialogueFiles(d,id='Igrolaba.Dialogues'){
 validateDialogues(d);
 const clean=s=>s.replace(/[$#^%@{}<>\[\]\\]/g,'').trim();
 return {
  'IgrolabaDialogues/manifest.json':JSON.stringify({Name:'Igrolaba — '+d.npc,Author:'Igrolaba Creator',Version:'1.0.0',Description:'Три оригинальные реплики '+d.npc+' для обычных дней.',UniqueID:id,MinimumApiVersion:'4.0.0',ContentPackFor:{UniqueID:'Pathoschild.ContentPatcher'}},null,2),
  'IgrolabaDialogues/content.json':JSON.stringify({Format:'2.0.0',Changes:[{Action:'EditData',Target:'Characters/Dialogue/'+d.npc,Entries:{Mon:clean(d.monday),Tue:clean(d.tuesday),Wed:clean(d.wednesday)}}]},null,2),
  'IgrolabaDialogues/README.txt':'Игролаба — диалоги для Stardew Valley 1.6\n\n1. Установите SMAPI: https://smapi.io\n2. Установите Content Patcher: https://www.nexusmods.com/stardewvalley/mods/1915\n3. Распакуйте папку IgrolabaDialogues в папку Mods игры.\n4. Запустите Stardew Valley через SMAPI.\n\nМод заменяет Mon/Tue/Wed у выбранного персонажа. Сезонные/событийные диалоги имеют приоритет; другие моды могут заменить эти же строки. Удаление папки выключает мод.\nФормат проверен автоматически; запуск в игре не проверялся.\n'
 };
}
