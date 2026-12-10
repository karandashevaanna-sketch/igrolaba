import test from 'node:test';
import assert from 'node:assert/strict';
import {EXAMPLES,validateArtifact,minecraftFiles,texturePixels} from '../public/minecraft.js';
import {zipFiles} from '../public/modpack.js';
test('recipe export uses Java 1.21.4 singular paths and recipe-book unlock',()=>{
 const files=minecraftFiles(EXAMPLES.recipe,undefined,'my_recipe');assert.equal(JSON.parse(files['pack.mcmeta']).pack.pack_format,61);
 const recipe=JSON.parse(files['data/igrolaba/recipe/my_recipe.json']);assert.equal(recipe.type,'minecraft:crafting_shapeless');assert.deepEqual(recipe.ingredients,['minecraft:apple','minecraft:gold_ingot']);assert.equal(recipe.result.id,'minecraft:golden_apple');assert.equal(recipe.result.count,1);
 assert.deepEqual(JSON.parse(files['data/igrolaba/advancement/unlock_my_recipe.json']).rewards.recipes,['igrolaba:my_recipe']);
});
test('advancement checks the requested item, uses modern icon id and a visible root',()=>{
 const files=minecraftFiles(EXAMPLES.advancement,undefined,'first_diamond');const a=JSON.parse(files['data/igrolaba/advancement/first_diamond.json']);assert.equal(a.criteria.found.trigger,'minecraft:inventory_changed');assert.equal(a.criteria.found.conditions.items[0].items,'minecraft:diamond');assert.equal(a.display.icon.id,'minecraft:diamond');assert.ok(a.display.background.endsWith('stone.png'));assert.deepEqual(a.requirements,[['found']]);
});
test('texture preserves transparency and cannot escape the allowlisted assets path',()=>{
 const pixels=texturePixels(EXAMPLES.texture);assert.equal(pixels.length,1024);assert.equal(pixels[3],0);assert.equal(pixels[(15*16)*4+3],255);
 const files=minecraftFiles(EXAMPLES.texture,new Uint8Array(8));assert.ok(Object.hasOwn(files,'assets/minecraft/textures/item/diamond_sword.png'));assert.equal(JSON.parse(files['pack.mcmeta']).pack.pack_format,46);
 assert.throws(()=>minecraftFiles({...EXAMPLES.texture,target:'../../.env'},new Uint8Array(8)));assert.throws(()=>minecraftFiles(EXAMPLES.recipe,undefined,'../escape'));
});
test('reject invalid generated artifacts and unsupported identifiers before export',()=>{
 assert.throws(()=>validateArtifact({...EXAMPLES.recipe,ingredients:['minecraft:unknown']}));assert.throws(()=>validateArtifact({...EXAMPLES.recipe,count:65}));assert.throws(()=>validateArtifact({...EXAMPLES.texture,rows:Array(16).fill('000')}));assert.throws(()=>validateArtifact({...EXAMPLES.widget,minutes:0}));assert.throws(()=>validateArtifact({...EXAMPLES.advancement,item:'minecraft:not_real'}));
});
