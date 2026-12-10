import test from 'node:test';
import assert from 'node:assert/strict';
import {TEMPLATES,renderSkin,validateSpec,layout,uvChecks} from '../public/skin.js';
import {dialogueFiles,zipFiles,crc32} from '../public/modpack.js';
test('all template base faces are opaque for both Minecraft arm models',()=>{
 for(const t of TEMPLATES)for(const model of ['classic','slim']){const s={...structuredClone(t),model},pixels=renderSkin(s);assert.equal(pixels.length,16384);assert.equal(uvChecks(s,pixels).baseOpaque,true);assert.equal(layout(model).rightArm.front[2],model==='slim'?3:4);assert.equal(pixels[(40*64+60)*4+3],0,'unused outer layer remains transparent');}
});
test('detail overflow cannot paint a neighbouring UV face',()=>{
 const s=structuredClone(TEMPLATES[0]),base=renderSkin(s);s.details=[{part:'head',face:'front',x:7,y:7,w:16,h:16,color:'#ff0000'}];const changed=renderSkin(s),indices=[];for(let i=0;i<4096;i++)if(base[i*4]!==changed[i*4]||base[i*4+1]!==changed[i*4+1]||base[i*4+2]!==changed[i*4+2])indices.push(i);assert.deepEqual(indices,[15*64+15]);
});
test('malformed provider output is rejected before rendering',()=>{
 for(const field of ['model','outfit','pattern']){const s=structuredClone(TEMPLATES[0]);s[field]='invalid';assert.throws(()=>validateSpec(s));}
 const s=structuredClone(TEMPLATES[0]);s.palette.primary='url(https://example.com)';assert.throws(()=>renderSkin(s));
 s.palette.primary='#113355';s.details=[{part:'head',face:'front',x:-1,y:0,w:2,h:2,color:'#ffffff'}];assert.throws(()=>renderSkin(s));
});
test('Stardew content pack targets the selected NPC and normal dialogue keys',()=>{
 const d={npc:'Linus',monday:'Звёзды сегодня яркие.$h',tuesday:'Садись у костра.',wednesday:'Спасибо за дружбу.'},files=dialogueFiles(d),manifest=JSON.parse(files['IgrolabaDialogues/manifest.json']),content=JSON.parse(files['IgrolabaDialogues/content.json']);assert.equal(manifest.ContentPackFor.UniqueID,'Pathoschild.ContentPatcher');assert.equal(content.Changes[0].Target,'Characters/Dialogue/Linus');assert.deepEqual(Object.keys(content.Changes[0].Entries),['Mon','Tue','Wed']);assert.ok(!content.Changes[0].Entries.Mon.includes('$'));assert.throws(()=>dialogueFiles({...d,npc:'../../secret'}));
});
test('ZIP has standard header and CRC-32 known vector',()=>{
 assert.equal(crc32(new TextEncoder().encode('123456789')),0xcbf43926);const z=zipFiles({'test.txt':'hello'}),v=new DataView(z.buffer);assert.equal(v.getUint32(0,true),0x04034b50);assert.equal(v.getUint32(z.length-22,true),0x06054b50);assert.throws(()=>zipFiles({'../key':'no'}));
});
