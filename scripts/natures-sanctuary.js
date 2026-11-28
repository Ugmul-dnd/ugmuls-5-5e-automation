const ID='ugmuls-5-5e-automation',pending=new Map();
const values=v=>v?.values?Array.from(v.values()):Array.isArray(v)?v:Object.values(v??{}),key=i=>i?.identifier??i?.system?.identifier;
const resistance=e=>values(e.system?.changes).find(c=>c.key==='system.traits.dr.value')?.value;
const wardTypes={arid:'fire',polar:'cold',temperate:'lightning',tropical:'poison'};
const placementTypes={dnd5eactivity000:'fire',aNIM3GrB97GSNZHG:'cold',G1htmQaxEZ0kwRK0:'lightning','0FT3EzkaLnht95Eo':'poison'};
function wardType(item){
 const actor=item.actor,ward=values(actor?.items).find(i=>i.type==='feat'&&key(i)==='natures-ward'&&i.system?.source?.rules!=='2014');if(!ward)return null;
 const active=values(ward.effects).find(e=>!e.disabled&&!e.isSuppressed&&!e.duration?.expired&&resistance(e));
 return active?resistance(active):wardTypes[actor?.getFlag?.(ID,'landSelection')?.type??actor?.flags?.[ID]?.landSelection?.type];
}
function sanctuaryWard(item,type){
 return values(item.effects).find(e=>resistance(e)===type&&values(e.statuses).includes('coverHalf'))??null;
}
async function sanctuarySource(item,type){
 const existing=values(item.effects).find(e=>(e.getFlag?.(ID,'sanctuaryCoverSource')??e.flags?.[ID]?.sanctuaryCoverSource)&&
  (resistance(e)??null)===(type??null));
 if(existing)return existing;
 const request=JSON.stringify([item.uuid,type??null]);
 if(pending.has(request))return pending.get(request);
 const changes=type?[{key:'system.traits.dr.value',type:'add',value:type}]:[];
 const task=item.createEmbeddedDocuments('ActiveEffect',[{
  name:type?`Nature’s Sanctuary: Half Cover and ${type} Resistance`:'Nature’s Sanctuary: Half Cover',
  img:item.img,type:'base',disabled:false,transfer:false,statuses:['coverHalf'],
  duration:{value:null,units:'seconds'},system:{changes},flags:{[ID]:{sanctuaryCoverSource:true}}
 }]).then(([effect])=>effect);
 pending.set(request,task);try{return await task;}finally{pending.delete(request);}
}
export async function sanctuaryRegionEffects(config,item,configured,region){
 if(config?.regionEffectSelector!=='naturesSanctuary'||key(item)!=='natures-sanctuary'||item.system?.source?.rules==='2014')return configured;
 if(!configured?.length)return [];
 const nativeEffects=values(item.effects).some(e=>values(e.statuses).includes('coverHalf')&&resistance(e)&&
  !(e.getFlag?.(ID,'sanctuaryCoverSource')??e.flags?.[ID]?.sanctuaryCoverSource));
 const placement=region?.flags?.dnd5e?.activity;
 const type=(!nativeEffects&&typeof placement==='string'?placementTypes[placement.split('.').at(-1)]:null)??wardType(item);
 const effect=sanctuaryWard(item,type)??await sanctuarySource(item,type);
 // One native area effect: cover is a status, never an additional AC change.
 // The native Region behavior handles entry, exit, movement and deletion.
 return [{id:'sanctuaryBuff01',name:'Sanctuary',effectUuid:effect.uuid,replaceSource:true}];
}
Hooks.once('ready',()=>{globalThis.Ugmuls55eAutomationSanctuary={regionEffects:sanctuaryRegionEffects};});
