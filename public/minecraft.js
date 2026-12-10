// Deliberately targets one verified Java release. No generated executable code.
export const MC_VERSION='1.21.4';
export const ITEMS=['stick','oak_planks','cobblestone','iron_ingot','gold_ingot','diamond','apple','golden_apple','torch','coal','bread','wheat','string','iron_sword','diamond_sword','emerald','diamond_pickaxe','stone'].map(x=>'minecraft:'+x);
export const ITEM_NAMES=['Палка','Дубовые доски','Булыжник','Железный слиток','Золотой слиток','Алмаз','Яблоко','Золотое яблоко','Факел','Уголь','Хлеб','Пшеница','Нить','Железный меч','Алмазный меч','Изумруд','Алмазная кирка','Камень'];
export const itemName=id=>ITEM_NAMES[ITEMS.indexOf(id)]||id;
export const TEXTURE_TARGETS={'item/diamond_sword':'Алмазный меч','item/diamond_pickaxe':'Алмазная кирка','item/apple':'Яблоко','block/stone':'Камень','block/oak_planks':'Дубовые доски'};
export const CREATIONS=[
 {id:'minecraft',icon:'✧',title:'Свой персонаж',subtitle:'Скин с твоим характером',format:'PNG 64 × 64',prompt:'Сделай скин лесного мага с золотыми рунами на зелёной мантии.'},
 {id:'minecraft_texture',icon:'▧',title:'Предмет или блок',subtitle:'Ледяной меч, лунный камень, волшебные доски',format:'Ресурс-пак · Java 1.21.4',prompt:'Создай бирюзовую текстуру ледяного алмазного меча со светлым лезвием и тёмной рукоятью.'},
 {id:'minecraft_recipe',icon:'⋈',title:'Свой рецепт',subtitle:'Задай, из чего собирать предмет',format:'Датапак · Java 1.21.4',prompt:'Создай рецепт крафта: из одного яблока и одного золотого слитка получается одно золотое яблоко.'},
 {id:'minecraft_advancement',icon:'◇',title:'Достижение',subtitle:'Твоя награда за находку в мире',format:'Датапак · Java 1.21.4',prompt:'Создай достижение «Первый блеск» за получение алмаза с тёплым поздравлением.'},
 {id:'widget',icon:'◷',title:'Виджет игрового вечера',subtitle:'Таймер, цели и перерыв',format:'Работает в Игролабе',prompt:'Собери виджет сессии Minecraft на 45 минут: построить маленький дом, найти уголь и сделать перерыв.'},
 {id:'stardew',icon:'☷',title:'Диалоги персонажа',subtitle:'Напиши свою историю для жителей долины',format:'Мод · Stardew Valley',prompt:'Придумай три тёплые реплики Линуса о звёздах и дружбе.'}
];
const color=/^#[0-9a-f]{6}$/i;
export function validateArtifact(a){
 if(!a||typeof a!=='object'||typeof a.title!=='string'||!a.title.trim()||a.title.length>100)throw Error('Укажи название до 100 символов');
 if(a.kind==='texture'){
  if(!Object.hasOwn(TEXTURE_TARGETS,a.target)||!Array.isArray(a.palette)||a.palette.length!==8||a.palette.some(x=>!color.test(x))||!Array.isArray(a.rows)||a.rows.length!==16||a.rows.some(x=>typeof x!=='string'||!/^[-0-7]{16}$/.test(x)))throw Error('Текстура должна содержать 16 строк по 16 пикселей и 8 цветов');
 }else if(a.kind==='recipe'){
  if(!Array.isArray(a.ingredients)||a.ingredients.length<1||a.ingredients.length>9||a.ingredients.some(x=>!ITEMS.includes(x))||!ITEMS.includes(a.result)||!Number.isInteger(a.count)||a.count<1||a.count>64)throw Error('Для рецепта нужны 1–9 ингредиентов и 1–64 предмета из каталога');
 }else if(a.kind==='advancement'){
  if(!ITEMS.includes(a.item)||typeof a.description!=='string'||a.description.length>240||!['task','goal','challenge'].includes(a.frame))throw Error('Неверные параметры достижения');
 }else if(a.kind==='widget'){
  if(!Number.isInteger(a.minutes)||a.minutes<1||a.minutes>240||!Array.isArray(a.tasks)||a.tasks.length<1||a.tasks.length>8||a.tasks.some(x=>typeof x!=='string'||!x.trim()||x.length>160))throw Error('Для виджета нужны 1–240 минут и до 8 коротких задач');
 }else throw Error('Неизвестный тип создания');
 return a;
}
export function texturePixels(a){validateArtifact(a);if(a.kind!=='texture')throw Error('Ожидается текстура');const p=new Uint8ClampedArray(16*16*4);for(let y=0;y<16;y++)for(let x=0;x<16;x++){const n=a.rows[y][x];if(n==='-')continue;const c=a.palette[Number(n)].slice(1).match(/../g).map(v=>parseInt(v,16));p.set([...c,255],(y*16+x)*4);}return p;}
const json=x=>JSON.stringify(x,null,2);
const installation='Minecraft Java '+MC_VERSION+'\n\nПакет создан Игролабой. Автоматически проверены JSON и структура ZIP. В самой игре запуск не проверялся. Не заявляется совместимость с другими версиями.\n';
export function minecraftFiles(a,pngBytes,packId='creation'){
 validateArtifact(a);if(!/^[a-z0-9_]{1,60}$/.test(packId))throw Error('Неверный идентификатор пакета');
 if(a.kind==='widget')return {'session.json':json({format:'igrolaba-collection-v1',items:[{type:'artifact',artifact:a}]}),'README.txt':'Виджет работает в Игролабе. Это не игровой HUD-мод. Импортируйте JSON через коллекцию Игролабы.\n'};
 if(a.kind==='texture'){
  if(!(pngBytes instanceof Uint8Array)||pngBytes.length<8)throw Error('Не передан PNG');
  return {'pack.mcmeta':json({pack:{pack_format:46,description:a.title}}),['assets/minecraft/textures/'+a.target+'.png']:pngBytes,'README.txt':installation+'Поместите ZIP в .minecraft/resourcepacks и включите его в Настройки → Наборы ресурсов. Это замена текстуры существующего предмета или блока; его свойства не меняются.\n'};
 }
 const files={'pack.mcmeta':json({pack:{pack_format:61,description:a.title}}),'README.txt':installation+'Поместите ZIP в папку datapacks нужного мира или добавьте пакет при создании мира. В одиночной игре сервер Игролабы не нужен. На чужом сервере пакет устанавливает владелец.\n'};
 if(a.kind==='recipe'){
  files['data/igrolaba/recipe/'+packId+'.json']=json({type:'minecraft:crafting_shapeless',category:'misc',ingredients:a.ingredients,result:{id:a.result,count:a.count}});
  files['data/igrolaba/advancement/unlock_'+packId+'.json']=json({criteria:{unlock:{trigger:'minecraft:tick'}},rewards:{recipes:['igrolaba:'+packId]}});
 }else{
  files['data/igrolaba/advancement/'+packId+'.json']=json({display:{icon:{id:a.item,count:1},title:a.title,description:a.description,background:'minecraft:textures/gui/advancements/backgrounds/stone.png',frame:a.frame,show_toast:true,announce_to_chat:true,hidden:false},criteria:{found:{trigger:'minecraft:inventory_changed',conditions:{items:[{items:a.item}]}}},requirements:[['found']]});
 }
 return files;
}
export const EXAMPLES={
 recipe:{kind:'recipe',title:'Золотое яблоко по-твоему',ingredients:['minecraft:apple','minecraft:gold_ingot'],result:'minecraft:golden_apple',count:1},
 advancement:{kind:'advancement',title:'Первый блеск',description:'Алмаз в кармане — приключение только начинается.',item:'minecraft:diamond',frame:'task'},
 widget:{kind:'widget',title:'Уютный вечер в Minecraft',minutes:45,tasks:['Построить маленький дом','Найти уголь','Сделать перерыв']},
 texture:{kind:'texture',title:'Ледяной меч',target:'item/diamond_sword',palette:['#e6ffff','#a4edf2','#5ac7df','#3093b4','#244c68','#182b42','#d4b780','#876441'],rows:['--------------00','-------------010','------------012-','-----------012--','----------012---','---------012----','--------012-----','-------012------','--6---012-------','---6-012--------','----612---------','----367---------','---35--7--------','--35------------','-35-------------','55--------------']}
};
