import {firearmContext} from './arcane-firearm.js';
import {createEventQueue,isRollAdjustmentLocked} from './shared-activity-card.js';
const ID='ugmuls-5-5e-automation',selected=new WeakMap(),pending=new WeakMap(),settlements=new WeakMap(),claims=new Map(),waiting=new Map(),wrapped=new WeakSet(),enqueue=createEventQueue();
const values=v=>v?.values?Array.from(v.values()):Array.isArray(v)?v:Object.values(v??{}),flag=(d,k)=>d?.getFlag?.(ID,k)??d?.flags?.[ID]?.[k],key=i=>i?.identifier||i?.system?.identifier;
const resolve=r=>{try{return typeof r==='string'?(globalThis.fromUuidSync?.(r,{strict:false})??game.messages.get(r.replace(/^ChatMessage\./,''))):r;}catch{return null;}};
const enabled=()=>game.settings.get(ID,'lunarVitalityAutomation')===true,authority=()=>game.user.isGM&&(!game.users.activeGM||game.users.activeGM.id===game.user.id),turn=()=>game.combat?.started?[game.combat.id,game.combat.round,game.combat.turn].join(':'):null,owns=(a,u)=>!!a&&(u?.isGM||a.testUserPermission?.(u,'OWNER'));
const remaining=i=>Number(i?.system?.uses?.value??Number(i?.system?.uses?.max)-Number(i?.system?.uses?.spent??0));
export function lunarFeature(actor){return values(actor?.items).find(i=>i.type==='feat'&&(i.name==="Moon's Inspiration"||i.id==='hofComMoonsInspi'||[i._stats?.compendiumSource,i._stats?.duplicateSource].some(r=>r?.endsWith('.hofComMoonsInspi'))))??values(actor?.items).find(i=>i.type==='feat'&&(i.name==="Eventide's Splendor"||i.id==='hofComEventidesS'));}
export const eventideFeature=a=>values(a?.items).find(i=>i.type==='feat'&&(i.name==="Eventide's Splendor"||i.id==='hofComEventidesS'||[i._stats?.compendiumSource,i._stats?.duplicateSource].some(r=>r?.endsWith('.hofComEventidesS'))));
const profile=f=>values(f?.system?.activities).find(a=>a.type==='heal'&&a.name==='Lunar Vitality'),resource=a=>values(a?.items).find(i=>key(i)==='bardic-inspiration');
export function lunarConsumptionActivity(feature,pool){
 const source=profile(feature),targets=values(source?.consumption?.targets);
 if(!targets.some(t=>t.type==='itemUses'&&t.target==='bardic-inspiration'))return source;
 // The book stores a symbolic resource identifier. Direct native consume()
 // looks up owned item IDs; bind a temporary copy without editing the feature.
 const bound=targets.map(t=>{const data=t.toObject?.()??foundry.utils.deepClone(t);return data.type==='itemUses'&&data.target==='bardic-inspiration'?{...data,target:pool.id}:data;});
 const item=feature.clone({['system.activities.'+(source.id??source._id)+'.consumption.targets']:bound},{keepId:true});
 return item.system.activities.get(source.id??source._id);
}
function formula(actor,a){const expression=a?.healing?.custom?.enabled?a.healing.custom.formula:a?.healing?.formula??(a?.healing?.number&&a?.healing?.denomination?`${a.healing.number}d${a.healing.denomination}${a.healing.bonus?'+'+a.healing.bonus:''}`:null);if(!expression)throw Error('Lunar Vitality is missing its native healing formula.');return CONFIG.Dice.BasicRoll.replaceFormulaData(expression,actor.getRollData?.()??{},{missing:0});}
export function captureLunarCast(activity,_usage,message){
 const actor=activity.actor??activity.item?.actor,feature=lunarFeature(actor),pool=resource(actor);if(!enabled()||activity.item?.type!=='spell'||!feature||!pool)return;
 let die;try{die=formula(actor,profile(feature));}catch(error){ui.notifications.warn(error.message);return;}
 const eventide=eventideFeature(actor);
 const vibrance=eventide&&[feature,eventide].flatMap(item=>values(item.system?.activities))
  .find(a=>a.type==='heal'&&((a.id??a._id)==='tj9Nc9indTq8N6EW'||a.name==='Vibrance of the Full Moon')&&
   (a.relevantLevel===undefined||((a.visibility?.level?.min??-Infinity)<=a.relevantLevel&&
   a.relevantLevel<=(a.visibility?.level?.max??Infinity))));
 let freeFormula;
 if(vibrance)try{freeFormula=formula(actor,vibrance);}catch(error){ui.notifications.warn(error.message);}
 message.data??={};message.data.flags??={};message.data.flags[ID]={...message.data.flags[ID],lunarVitalityCast:{actor:actor.uuid,feature:feature.uuid,resource:pool.uuid,formula:die,...(freeFormula?{eventide:eventide.uuid,freeFormula}:{})}};
}
function recorded(app,c){const card=globalThis.Ugmuls55eAutomationPendingDamage?.pendingCard?.(app);return values(card?.system?.targets??app.message?.data?.system?.targets??c.cast?.system?.targets);}
const recipientActor=doc=>doc?.actor??(doc?.system?.attributes?.hp?doc:null);
export function lunarContext(app){
 const base=firearmContext(app),rider=flag(app.message?.data,'moonlightHealing')??flag(globalThis.Ugmuls55eAutomationPendingDamage?.pendingCard?.(app),'moonlightHealing'),blessing=rider?globalThis.Ugmuls55eAutomationBlessingMoonlight?.lunarSource?.(rider,game.user):null,c=blessing?{...base,cast:blessing.cast}:base,snapshot=flag(c.cast,'lunarVitalityCast'),feature=lunarFeature(c.actor),pool=resource(c.actor),card=globalThis.Ugmuls55eAutomationPendingDamage?.pendingCard?.(app);
 if(!enabled()||!c.actor?.isOwner||(c.item?.type!=='spell'&&!blessing)||(rider&&!blessing)||blessing&&(c.activity?.type!=='heal'||c.item?.uuid!==blessing.feature.uuid)||!snapshot||feature?.uuid!==snapshot.feature||pool?.uuid!==snapshot.resource||snapshot.actor!==c.actor.uuid||flag(c.cast,'targetsConfirmationCanceled')||card&&isRollAdjustmentLocked(card))return null;
 const targets=recorded(app,c).flatMap(d=>{const token=resolve(d.token)??resolve(d.actor),actor=recipientActor(token),hp=actor?.system?.attributes?.hp;return token&&actor&&Number(hp?.value)<Number(hp?.max)?[{token,actor,name:d.name??token.name??actor.name}]:[];});
 return {...c,snapshot,feature,pool,card,targets,rider,free:snapshot.eventide===eventideFeature(c.actor)?.uuid&&!!snapshot.freeFormula};
}
const used=c=>!!turn()&&flag(c.actor,'lunarVitalityTurn')?.turn===turn();
const healingPart=(app,rolls)=>rolls.slice(0,app.config?.rolls?.length??1).find(r=>r.options?.type==='healing'&&!r.options?.rsaLunarVitality);
export function selectLunar(app,yes,target=selected.get(app)?.target){selected.set(app,{yes:yes==='free'?'free':yes===true,target});}
export function addLunarChoice(app){
 const c=lunarContext(app);if(!c||!healingPart(app,app.rolls??[]))return;const state=selected.get(app),unavailable=(!c.free&&remaining(c.pool)<1)||!c.targets.length,row=globalThis.Ugmuls55eAutomationDamage?.addDamageChoice(app,{key:'lunar-vitality',label:'Lunar Vitality',choices:c.free?[['yes','Yes'],['no','No'],['free','Free']]:undefined,value:state?.yes==='free'?'free':state?.yes===true,used:used(c),disabled:unavailable,change:yes=>selectLunar(app,yes)});
 if(row&&c.free){const choice=row.querySelector('.form-fields select');if(choice){choice.value=state?.yes==='free'?'free':state?.yes===true&&remaining(c.pool)>0?'yes':'no';const paid=values(choice.options).find(o=>o.value==='yes');if(paid)paid.disabled=remaining(c.pool)<1;}if(!row.querySelector('[data-lunar-info]')){const info=document.createElement('p');info.dataset.lunarInfo='';info.className='hint';info.textContent='Free applies '+c.snapshot.freeFormula+' healing in place of a Bardic Inspiration die. No Inspiration is consumed.';row.append(info);}}
 if(!row||c.targets.length<2||row.querySelector('[data-lunar-recipient]'))return;const choose=document.createElement('select');choose.dataset.lunarRecipient='';choose.setAttribute('aria-label','Lunar Vitality recipient');choose.disabled=unavailable||used(c);
 for(const target of c.targets){const option=document.createElement('option');option.value=target.token.uuid;option.textContent=target.name;choose.append(option);}choose.value=c.targets.find(t=>t.token.uuid===state?.target)?.token.uuid??c.targets[0].token.uuid;choose.addEventListener('change',()=>{selectLunar(app,selected.get(app)?.yes,choose.value);app.rebuild();});row.querySelector('.form-fields')?.append(choose);
}
export function finalizeLunar(app,rolls,{preview=false}={}){
 if(!preview)pending.delete(app);const original=rolls.filter(r=>!r.options?.rsaLunarVitality),c=lunarContext(app),state=selected.get(app);if(!c||!state?.yes||used(c)||(state.yes==='free'?!c.free:remaining(c.pool)<1))return original;
 const target=c.targets.find(t=>t.token.uuid===state.target)??c.targets[0],part=healingPart(app,original);if(!target||!part)return original;
 const roll=new CONFIG.Dice.DamageRoll((state.yes==='free'?c.snapshot.freeFormula:c.snapshot.formula)+'[Lunar Vitality]',c.actor.getRollData?.()??{},{type:'healing',types:['healing'],properties:values(part.options?.properties),flavor:'Lunar Vitality',isCritical:false,critical:{allow:false,bonusDice:0,bonusDamage:''},rsaLunarVitality:true});
 if(!preview)pending.set(app,{...c,target,free:state.yes==='free',session:flag(c.card,'pendingDamage')?.session});return [...original,roll];
}
const ledger=c=>values(flag(c,'lunarVitalityGrants'));
function belongsToCast(card,cast){const seen=new Set();for(let c=card;c&&!seen.has(c)&&seen.size<32;c=resolve(c.system?.origin)){if(c===cast)return true;seen.add(c);}return false;}
function healingFor(cast,request){return values(cast?.getAssociatedRolls?.('healing')).find(c=>flag(c,'lunarVitality')?.request===request);}
export function lunarOperation(operation,payload,user=game.user){return enqueue(async()=>{
 if(!authority()||!user?.active||typeof payload?.request!=='string'||!/^[A-Za-z0-9_-]{1,64}$/.test(payload.request))throw Error('Invalid Lunar Vitality request.');
 if(operation==='buff')return applyLunarSpeed(game.messages.get(payload.card),payload.request,user);
 if(operation==='keep'||operation==='rollback'){
  const entry=claims.get(payload.request);if(!entry||entry.user!==user.id)return;const healing=healingFor(entry.cast,payload.request);
  if(operation==='rollback'&&!(healing&&isRollAdjustmentLocked(healing))){if(entry.deltas)await entry.activity.refund(entry.deltas);await entry.cast.setFlag(ID,'lunarVitalityGrants',ledger(entry.cast).filter(r=>r.request!==payload.request));if(flag(entry.actor,'lunarVitalityTurn')?.request===payload.request){if(entry.previous)await entry.actor.setFlag(ID,'lunarVitalityTurn',entry.previous);else await entry.actor.unsetFlag(ID,'lunarVitalityTurn');}}
  else await entry.cast.setFlag(ID,'lunarVitalityGrants',ledger(entry.cast).map(r=>r.request===payload.request?{...r,committed:true}:r));claims.delete(payload.request);return;
 }
 if(operation!=='claim')throw Error('Unknown Lunar Vitality operation.');if(claims.has(payload.request)){const prior=claims.get(payload.request);if(prior.user!==user.id)throw Error('This Lunar Vitality use is already claimed.');return prior.record;}
 const actor=resolve(payload.actor),cast=game.messages.get(payload.cast),snapshot=flag(cast,'lunarVitalityCast'),feature=lunarFeature(actor),pool=resource(actor),activity=profile(feature),card=payload.healing?game.messages.get(payload.healing):null,target=resolve(payload.target),targetActor=recipientActor(target),targets=values(card?.system?.targets??cast?.system?.targets),hp=targetActor?.system?.attributes?.hp;
 const blessing=payload.moonlightHealing?globalThis.Ugmuls55eAutomationBlessingMoonlight?.lunarSource?.(payload.moonlightHealing,user):null;
 if(payload.moonlightHealing&&(!blessing||blessing.cast.id!==cast?.id||blessing.actor.uuid!==actor?.uuid||target?.uuid!==payload.moonlightHealing.target))throw Error('The Moonlight Healing source changed.');
 if(blessing&&card){const native=card.getAssociatedActivity?.({scaled:true}),ref=card.system?.origin,origin=typeof ref==='string'?ref.replace(/^ChatMessage\./,''):ref?.id;if(native?.type!=='heal'||native.item?.uuid!==blessing.feature.uuid||origin!==payload.moonlightHealing.save)throw Error('The Moonlight Healing activity or source changed.');}
 const eligibleTargets=blessing?[{token:payload.moonlightHealing.target}]:targets;
 const free=payload.free===true,validFree=free&&snapshot?.eventide===eventideFeature(actor)?.uuid&&!!snapshot?.freeFormula;
 const receipt=ledger(cast).find(r=>r.request===payload.request);if(receipt?.paid&&owns(actor,user)&&receipt.actor===actor.uuid)return receipt;
 if(!enabled()||!owns(actor,user)||!feature||!pool||!snapshot||snapshot.actor!==actor.uuid||snapshot.feature!==feature.uuid||snapshot.resource!==pool.uuid||cast.getAssociatedActor?.()?.uuid!==actor.uuid||cast.getAssociatedItem?.()?.type!=='spell'||flag(cast,'targetsConfirmationCanceled')||!activity||!targetActor||!eligibleTargets.some(d=>(d.token??d.actor)===target.uuid)||!(Number(hp?.value)<Number(hp?.max))||(free?!validFree:remaining(pool)<1)||payload.formula!==(free?snapshot.freeFormula:snapshot.formula)||turn()&&flag(actor,'lunarVitalityTurn')?.turn===turn()||card&&(card.type!=='healing'||(!belongsToCast(card,cast)&&!blessing)||blessing&&flag(card,'moonlightHealing')?.request!==payload.moonlightHealing.request||isRollAdjustmentLocked(card)||card.getAssociatedActor?.()?.uuid!==actor.uuid||flag(card,'pendingDamage')?.session!==payload.session||flag(card,'pendingDamage')?.userId!==user.id))throw Error('Lunar Vitality needs an available Inspiration die and a recorded creature receiving spell healing.');
 // This is validated rider spending, not a new manual activity on the GM's
 // client. Carry the recorded recipient and automation marker so native/module
 // consumption guards never consult the GM's unrelated current target selection.
 const spending=free?activity:lunarConsumptionActivity(feature,pool),message={data:{system:{targets:[{actor:targetActor.uuid,...(target?.actor?{token:target.uuid}:{})}]},flags:{[ID]:{riderTriggered:true}}}},updates=free?{}:await spending.consume({consume:{action:false,resources:true,spellSlot:false},scaling:0},message),deltas=message.data?.system?.deltas;
 if(!free&&(updates===false||!values(deltas?.item?.[pool.id]).some(d=>d.keyPath==='system.uses.spent'&&d.delta>0))){if(deltas)await spending.refund(deltas);throw Error('Lunar Vitality did not consume its native Bardic Inspiration cost.');}
 const previous=flag(actor,'lunarVitalityTurn'),record={request:payload.request,actor:actor.uuid,feature:feature.uuid,resource:pool.uuid,cast:cast.id,target:target.uuid,targetActor:targetActor.uuid,formula:free?snapshot.freeFormula:snapshot.formula,free,turn:turn(),paid:true};
 try{if(record.turn)await actor.setFlag(ID,'lunarVitalityTurn',record);await cast.setFlag(ID,'lunarVitalityGrants',[...ledger(cast),record]);}catch(error){if(deltas)await spending.refund(deltas);if(flag(actor,'lunarVitalityTurn')?.request===record.request){if(previous)await actor.setFlag(ID,'lunarVitalityTurn',previous);else await actor.unsetFlag(ID,'lunarVitalityTurn');}throw error;}
 claims.set(record.request,{actor,cast,activity:spending,deltas,previous,record,user:user.id});return record;
});}
async function operate(operation,payload){const gm=game.users.activeGM;if(!gm||gm.id===game.user.id)return lunarOperation(operation,payload);const request=foundry.utils.randomID();return new Promise((resolve,reject)=>{const timer=setTimeout(()=>{waiting.delete(request);reject(Error('The GM did not answer Lunar Vitality.'));},15000);waiting.set(request,{resolve,reject,timer});game.socket.emit('module.'+ID,{action:'lunarVitalityOperation',operation,payload,request,user:game.user.id,gm:gm.id});});}
export async function commitLunar(app,options){
 const entry=pending.get(app);pending.delete(app);if(!entry||!options?.dnd5e?.submitted)return;const c=lunarContext(app);if(!c||used(c)||!c.targets.some(t=>t.token.uuid===entry.target.token.uuid))throw Error('Lunar Vitality changed. Reopen the healing configuration.');
 const payload={request:foundry.utils.randomID(),actor:c.actor.uuid,cast:c.cast.id,healing:c.card?.id,session:entry.session,target:entry.target.token.uuid,formula:entry.free?c.snapshot.freeFormula:c.snapshot.formula,free:entry.free,...(c.rider?{moonlightHealing:c.rider}:{})};let record;try{record=await operate('claim',payload);}catch(error){await operate('rollback',payload);throw error;}settlements.set(app.message,payload);app.message.data??={};app.message.data.flags??={};app.message.data.flags[ID]={...app.message.data.flags[ID],lunarVitality:record};
}
export function installLunarRoll(Type=CONFIG.Dice.DamageRoll){
 if(!Type?.build||wrapped.has(Type))return;wrapped.add(Type);const build=Type.build,configure=Type.buildConfigure;
 if(configure)Type.buildConfigure=async function(config,dialog,message){const rolls=await configure.call(this,config,dialog,message);if(dialog.configure!==false||!rolls?.length)return rolls;return finalizeLunar({config,message},rolls);};
 Type.build=async function(config,dialog,message={}){let success=false;try{const result=await build.call(this,config,dialog,message);success=!!result?.length;return result;}finally{const payload=settlements.get(message);if(payload){settlements.delete(message);await operate(success?'keep':'rollback',payload);}}};
}
export function installLunarTargets(ActorType=CONFIG.Actor?.documentClass,TrayType=globalThis.customElements?.get?.('damage-application')){
 const p=TrayType?.prototype;if(p?.getMergedOptions&&!wrapped.has(p)){wrapped.add(p);const get=p.getMergedOptions;p.getMergedOptions=function(uuid){return {...get.call(this,uuid),rsaLunarVitalityTarget:uuid};};}
 const a=ActorType?.prototype;if(!a?.calculateDamage||wrapped.has(a))return;wrapped.add(a);const calculate=a.calculateDamage;
 a.calculateDamage=function(damages,options={}){const card=resolve(options.originatingMessage??options.origin),record=flag(card,'lunarVitality'),target=options.rsaLunarVitalityTarget??options.rsaAutoDamageToken;if(!record||options.rsaUndoDamage||!Array.isArray(damages)||(target?target===record.target:this.uuid===record.targetActor))return calculate.call(this,damages,options);const bonusRoll=values(card.rolls).find(r=>r.options?.rsaLunarVitality&&r.options?.type==='healing'),properties=values(bonusRoll?.options?.properties).sort().join('|');let bonus=Number(bonusRoll?.total??0);const filtered=damages.map(d=>{if(d.type!=='healing'||!(bonus>0)||d.properties!==undefined&&values(d.properties).sort().join('|')!==properties)return d;const amount=Math.min(Math.max(0,Number(d.value)||0),bonus);bonus-=amount;return {...d,value:d.value-amount};});return calculate.call(this,filtered,options);};
}
export async function applyLunarSpeed(card,request,user=game.user){
 const record=flag(card,'lunarVitality'),cast=game.messages.get(record?.cast),paid=ledger(cast).find(r=>r.request===request),actor=resolve(record?.actor),target=recipientActor(resolve(record?.target)),feature=lunarFeature(actor),profileActivity=profile(feature),bonus=values(card?.rolls).find(r=>r.options?.rsaLunarVitality&&r.options?.type==='healing'&&Number(r.total)>0),restored=values(flag(card,'damageUndoHistory')).filter(r=>r.actorUuid===record?.targetActor&&values(r.changes).some(c=>c.key==='value'&&Number(c.after)>Number(c.before)));
 if(!enabled()||!user.isGM||!record||record.request!==request||!paid?.paid||paid.target!==record.target||!feature||record.feature!==feature.uuid||card.getAssociatedActor?.()?.uuid!==actor?.uuid||!target||target.uuid!==record.targetActor||flag(card,'pendingDamage')||!bonus||!restored.length)return;
 const ids=values(profileActivity?.effects).map(e=>e._id??e.id),source=values(feature.effects).find(e=>ids.includes(e.id??e._id))??values(feature.effects).find(e=>e.name==='Lunar Vitality');if(!source)throw Error('Lunar Vitality is missing its native Speed effect.');
 const applied=flag(card,'lunarVitalityBuff'),history=restored.map(r=>r.id);if(applied?.request===request&&history.every(id=>applied.healing?.includes(id))&&resolve(applied.effect))return;
 const prior=values(target.effects).find(e=>flag(e,'lunarVitality')),before=prior?.toObject(),data=source.toObject();delete data._id;delete data.start;data.name='Lunar Vitality';data.disabled=false;data.transfer=false;data.start=CONFIG.ActiveEffect.documentClass.getEffectStart();data.duration={value:null,units:'seconds',expiry:'targetEnd',expired:false};data.system={...data.system,origin:{actor:actor.uuid,item:feature.uuid,activity:profileActivity.uuid,message:card.uuid}};data.flags={...data.flags,[ID]:{...data.flags?.[ID],lunarVitality:{request,caster:actor.uuid,target:record.target}}};
 const effect=prior?(await prior.update(data),prior):(await target.createEmbeddedDocuments('ActiveEffect',[data]))[0];if(!effect)throw Error('Lunar Vitality Speed could not be applied.');
 try{await card.update({['flags.'+ID+'.effectUndoHistory']:[...values(flag(card,'effectUndoHistory')),{id:foundry.utils.randomID(),effectUuid:effect.uuid,sourceMessage:card.uuid,before:before??null}],['flags.'+ID+'.lunarVitalityBuff']:{request,effect:effect.uuid,healing:history}});}catch(error){if(prior)await prior.update(before);else await effect.delete();throw error;}
}
function report(error){console.error('Lunar Vitality',error);ui.notifications.error(error.message);}
Hooks.once('init',()=>game.settings.register(ID,'lunarVitalityAutomation',{name:'Moon Bard: Lunar Vitality',hint:'Offer Lunar Vitality in spell healing configuration. Spend the native Bardic Inspiration use once per turn, add the native die to one recorded recipient, and apply the native +10-foot Speed effect after HP restoration until that recipient’s next turn ends.',scope:'world',config:true,type:Boolean,default:true}));
Hooks.once('ready',()=>{
 globalThis.Ugmuls55eAutomationLunarVitality={addChoice:addLunarChoice,finalize:finalizeLunar,commit:commitLunar};installLunarRoll();installLunarTargets();Hooks.on('dnd5e.postActivityConsumption',captureLunarCast);
 Hooks.on('dnd5e.preRollDamageV2',(config,dialog,message)=>{const c=lunarContext({config,message});if(!c)return;const configure=dialog.configure;Object.assign(dialog,globalThis.Ugmuls55eAutomationDamage?.configurePromptDialog('damage',dialog)??dialog);if(configure===false)dialog.configure=false;});
 const speed=card=>{const meta=flag(card,'lunarVitality');if(authority()&&meta&&card.type==='healing'&&!flag(card,'pendingDamage'))lunarOperation('buff',{card:card.id,request:meta.request},game.user).catch(report);};
 Hooks.on('updateChatMessage',(card,changes={})=>{if(changes['flags.'+ID+'.damageUndoHistory']||changes.flags?.[ID]?.damageUndoHistory)speed(card);});
 game.socket.on('module.'+ID,p=>{if(p?.action==='lunarVitalityReply'&&p.user===game.user.id){const job=waiting.get(p.request);if(!job)return;waiting.delete(p.request);clearTimeout(job.timer);p.error?job.reject(Error(p.error)):job.resolve(p.result);return;}if(p?.action!=='lunarVitalityOperation'||!authority()||p.gm!==game.user.id)return;const user=game.users.get(p.user);if(!user?.active)return;lunarOperation(p.operation,p.payload,user).then(result=>game.socket.emit('module.'+ID,{action:'lunarVitalityReply',request:p.request,user:user.id,result}),error=>game.socket.emit('module.'+ID,{action:'lunarVitalityReply',request:p.request,user:user.id,error:error.message}));});
});
