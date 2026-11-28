// Timing: legacy holds; staged timing takes precedence (docs/reaction-timing.md).
import {bastionCandidates} from "./bastion-of-law.js";
import {balanceCandidates,balanceDisabled,captureBalance} from "./restore-balance.js";
import {beguilingCandidates} from './beguiling-defenses.js';
import {canEmpower} from './empowered-spell.js';
import {canSeek} from './seeking-spell.js';
import {canPrecision} from './battlemaster.js';
import {canUseLuck} from './dark-ones-own-luck.js';
import {canFocus} from './fanatical-focus.js';
import {canIndomitable} from './indomitable.js';
import {canDisciplinedSurvivor} from './disciplined-survivor.js';
import {sharedResilienceCandidates} from './shared-resilience.js';
import {canHoming} from './homing-strikes.js';
import {canPeerless} from './peerless-skill.js';
import {valorDefenders} from './combat-inspiration.js';
import {uncannyCandidates} from './uncanny-dodge.js';
import {chainResistanceCandidates} from './chain-investment.js';
import {defenseCandidates} from './superior-hunters-defense.js';
import {rebukeCandidates} from './elemental-rebuke.js';
import {createEventQueue,linkedHpCards,isRollAdjustmentLocked} from './shared-activity-card.js';
import {shieldActivity} from './shield-reaction.js';
import {flashCandidates} from './flash-of-genius.js';
import {omenCandidates,omenDisabled,captureOmen} from './cosmic-omen.js';
import {canInspire} from './bardic-inspiration.js';
import {cuttingCandidates} from './cutting-words.js';
import {parryCandidate} from './parry.js';
import {deflectCandidates} from './deflect-attacks.js';
import {fieldCandidates} from './protective-field.js';
import {deflectCandidates as steelCandidates} from './steel-deflect.js';
const declineQueue=createEventQueue();
const ID='ugmuls-5-5e-automation',stopped=new Set(),stopping=new Map(),finishing=new Map(),live=new WeakSet(),pendingReactions=new WeakMap();
const flag=(d,k)=>d?.getFlag?.(ID,k)??d?.flags?.[ID]?.[k],values=v=>Array.from(v?.values?.()??v??[]);
const origin=c=>typeof c?.system?.origin==='string'?game.messages.get(c.system.origin.replace(/^ChatMessage\./,'')):c?.system?.origin;
const authority=()=>game.user.isGM&&(!game.users.activeGM||game.users.activeGM.id===game.user.id);
export const reactiveEnabled=()=>game.settings.get(ID,'reactiveAutoApply')===true;
const declarationFeatures=new Set(['Warding Flare','Lucky','Deflect Attack','Restore Balance']);
function pauseAllowed(feature,card){
 const stage=card.type==='attack'?(declarationFeatures.has(feature)?'declare':'outcome'):card.type;
 return stage==='check'||globalThis.Ugmuls55eAutomationReactionTriggers?.allows(feature,stage)!==false;
}
export function reactiveScope(card){
 let root=card;if(card?.type==='damage'||card?.type==='healing'){
  const explicit=flag(card,'damageAttackId');if(explicit)root=game.messages.get(explicit)??card;else root=origin(card)??card;
 }
 if(['save','check'].includes(root?.type)&&origin(root))root=origin(root);
 const tests=root?.type==='attack'?[root]:['save','check'].includes(root?.type)?[root]:[...values(root?.getAssociatedRolls?.('save')),...values(root?.getAssociatedRolls?.('check'))];
 if(['save','check'].includes(card?.type)&&!tests.some(t=>t.id===card.id))tests.push(card);
 const hp=root?.type==='attack'?linkedHpCards(root):[...values(root?.getAssociatedRolls?.('damage')),...values(root?.getAssociatedRolls?.('healing'))];
 return {root,tests,hp:[...new Map([...hp,...(['damage','healing'].includes(card?.type)?[card]:[])].map(c=>[c.id,c])).values()].filter(c=>!flag(c,'masteryGrazeUndone')&&(!flag(c,'masteryGraze')||root?.type!=='attack'||values(root.system?.evaluatedTargets).some(t=>t.token===(flag(c,'masteryGrazeTarget')??c.system?.targets?.[0]?.token)&&t.isMiss===true)))};
}
function shieldOffered(card){
 if(globalThis.Ugmuls55eAutomationReactionTiming?.closed(card,'shield'))return false;
 if(card.rolls?.some(roll=>roll.isCritical===true)||game.settings.get(ID,'showShieldReaction')!==true||card.type!=='attack'||isRollAdjustmentLocked(card)||card.isContentVisible===false)return false;
 const hits=new Set(values(card.system?.evaluatedTargets).filter(t=>t.isMiss===false).map(t=>t.token));
 return values(card.system?.targets).some(t=>{if(!hits.has(t.token))return false;let token;try{token=fromUuidSync(t.token,{strict:false});}catch{return false;}return !!shieldActivity(token?.actor);});
}
export function availableReactions(card){
 const {tests,hp}=reactiveScope(card),found=new Set();
 let source;
 const offer=feature=>{if(pauseAllowed(feature,source))found.add(feature);};
 for(const test of tests){
  source=test;
  if(canSeek(test,game.user))offer('Seeking Spell');if(canPrecision(test,game.user))offer('Precision Attack');if(valorDefenders(test,game.user).length)offer('Combat Inspiration AC');if(uncannyCandidates(test,game.user).length)offer('Uncanny Dodge');if(rebukeCandidates(test,game.user).length)offer('Elemental Rebuke');
  if(globalThis.Ugmuls55eAutomationGuidedStrike?.candidates(test,game.user)?.length)offer('Guided Strike');
  if(globalThis.Ugmuls55eAutomationMageSlayer?.canGuard(test,game.user))offer('Guarded Mind');
  if(globalThis.Ugmuls55eAutomationLucky?.candidates(test,game.user)?.length)offer('Lucky');
  if(globalThis.Ugmuls55eAutomationDuelist?.candidates(test,game.user)?.length)offer('Defensive Duelist');
  if(globalThis.Ugmuls55eAutomationIllusorySelf?.candidates(test,game.user)?.length)offer('Illusory Self');
  if(globalThis.Ugmuls55eAutomationInstinctiveCharm?.candidates(test,game.user)?.length||globalThis.Ugmuls55eAutomationInstinctiveCharm?.ready(test)===false)offer('Instinctive Charm');
  if(globalThis.Ugmuls55eAutomationWardingFlare?.candidates(test,game.user)?.length)offer('Warding Flare');
  if(shieldOffered(test))offer('Shield');if(steelCandidates(test,game.user).length)offer('Deflect Attack');
  for(let index=0;index<(test.rolls?.length??0);index++){
   if(canUseLuck(test,game.user,index))offer('Dark One’s Own Luck');if(canFocus(test,game.user,index))offer('Fanatical Focus');if(canIndomitable(test,game.user,index))offer('Indomitable');if(canDisciplinedSurvivor(test,game.user,index))offer('Disciplined Survivor');if(sharedResilienceCandidates(test,game.user,index).length)offer('Shared Resilience');if(canHoming(test,game.user,index))offer('Homing Strikes');if(canPeerless(test,game.user,index))offer('Peerless Skill');
   if(flashCandidates(test,game.user,index).length)offer('Flash of Genius');
   if(globalThis.Ugmuls55eAutomationCountercharm?.candidates(test,game.user,index)?.length)offer('Countercharm');
   if(balanceCandidates(test,index,game.user).length&&!balanceDisabled(test))offer('Restore Balance');
   if(globalThis.Ugmuls55eAutomationModifyMagic?.eligible(test,index,game.user))offer('Tenacious Spell');
   if(globalThis.Ugmuls55eAutomationBendLuck?.candidates?.(test,index,game.user)?.length&&!globalThis.Ugmuls55eAutomationBendLuck.disabled(test))offer('Bend Luck');
   if(omenCandidates(test,index,game.user).some(e=>!omenDisabled(test,e,index)))offer('Cosmic Omen');
   if(canInspire(test,game.user,index))offer('Bardic Inspiration');
   if(cuttingCandidates(test,game.user,index).length)offer('Cutting Words');
  }
 }
 for(const damage of hp){
  source=damage;
  for(const choice of globalThis.Ugmuls55eAutomationCustomReactions?.choices(damage,'damage',game.user)??[])found.add(choice.entry.name);
  if(damage.type!=='damage')continue;if(globalThis.Ugmuls55eAutomationSentinel?.candidates(damage,game.user)?.length)offer('Sentinel at Deaths Door');if(globalThis.Ugmuls55eAutomationSongDefense?.candidates?.(damage,game.user)?.length)offer('Song of Defense');if(globalThis.Ugmuls55eAutomationProjectedWard?.candidates?.(damage,game.user)?.length)offer('Projected Ward');if(globalThis.Ugmuls55eAutomationCrown?.candidates?.(damage,game.user)?.length)offer('Burning Life Force');if(bastionCandidates(damage,game.user).length)offer('Bastion of Law');if(beguilingCandidates(damage,game.user).length)offer('Beguiling Defenses');if(globalThis.Ugmuls55eAutomationWeaponFeats?.available(damage))offer('Piercer');if(canEmpower(damage,game.user))offer('Empowered Spell');if(uncannyCandidates(damage,game.user).length)offer('Uncanny Dodge');if(chainResistanceCandidates(damage,game.user).length)offer('Investment Resistance');if(defenseCandidates(damage,game.user).length)offer('Superior Hunter’s Defense');if(rebukeCandidates(damage,game.user).length)offer('Elemental Rebuke');if(parryCandidate(damage,game.user))offer('Parry');if(deflectCandidates(damage,game.user).length)offer('Deflect Attacks');if(fieldCandidates(damage,game.user).length)offer('Protective Field');
  for(let index=0;index<(damage.rolls?.length??0);index++)if(cuttingCandidates(damage,game.user,index).length)offer('Cutting Words');
 }
 return [...found];
}
export function reactiveDamageRollPending(card){
 const {root,hp}=reactiveScope(card),activity=root?.getAssociatedActivity?.({scaled:true});
 const expectsDamage=(activity?.damage?.parts?.length??0)>0||activity?.damage?.includeBase&&activity.item?.system?.offersBaseDamage&&!!activity.item.system.damage.base?.formula;
 return hp.some(c=>c.type==='damage'&&(flag(c,'pendingDamage')||!c.rolls?.length))||!!expectsDamage&&!hp.some(c=>c.type==='damage');
}
export async function stopForReactions(card){
 if(globalThis.Ugmuls55eAutomationCustomReactions?.anyBusy()&&reactiveScope(card).hp.some(c=>globalThis.Ugmuls55eAutomationCustomReactions.busy(c)))return true;
 if(flag(card,'parryAdjusting')||flag(card,'cosmicOmenAdjusting')||flag(card,'superiorHunterDefensePending')||flag(card,'chainResistancePending')||reactiveScope(card).hp.some(c=>flag(c,'parryAdjusting')||flag(c,'chainResistancePending')||flag(c,'superiorHunterDefensePending')))return true;
 if(globalThis.Ugmuls55eAutomationReactionTiming?.blocked(card))return true;
 if(globalThis.Ugmuls55eAutomationMirrorImage?.ready(card)===false)return true;
 if(globalThis.Ugmuls55eAutomationUnbreakable?.ready(card)===false)return true;
 if(!authority()||!reactiveEnabled()||card?.type==='healing')return false;if(globalThis.Ugmuls55eAutomationSentinel?.ready(card)===false)return true;if(globalThis.Ugmuls55eAutomationModifyMagic?.ready(card)===false)return true;if(globalThis.Ugmuls55eAutomationWardingFlare?.ready(card)===false)return true;if(globalThis.Ugmuls55eAutomationBalance?.ready(card)===false||globalThis.Ugmuls55eAutomationBendLuck?.ready(card)===false)return true;const {root}=reactiveScope(card);if(globalThis.Ugmuls55eAutomationMageSlayer?.ready(card)===false)return true;if(globalThis.Ugmuls55eAutomationLucky?.ready(root)===false)return true;if(globalThis.Ugmuls55eAutomationDuelist?.ready(root)===false)return true;if(globalThis.Ugmuls55eAutomationIllusorySelf?.ready(root)===false)return true;if(globalThis.Ugmuls55eAutomationInstinctiveCharm?.ready(root)===false)return true;if(!root||flag(root,'manualDamageWorkflow')||flag(origin(root),'manualDamageWorkflow'))return false;
 if(stopped.has(root.id)||flag(root,'reactiveAutomationStopped'))return true;
 for(const test of reactiveScope(card).tests)if(live.has(test)){await captureOmen(test);await captureBalance(test);await globalThis.Ugmuls55eAutomationLucky?.capture(test);await globalThis.Ugmuls55eAutomationDuelist?.capture(test);await globalThis.Ugmuls55eAutomationCountercharm?.capture(test);await globalThis.Ugmuls55eAutomationWardingFlare?.capture(test);await globalThis.Ugmuls55eAutomationIllusorySelf?.capture(test);await globalThis.Ugmuls55eAutomationInstinctiveCharm?.capture(test);await globalThis.Ugmuls55eAutomationBendLuck?.capture?.(test);}
 const reasons=availableReactions(card);if(!reasons.length)return reactiveDamageRollPending(card);
 // A terminal stop, not a waiting task. Later ordinary renders return here
 // without more reaction/range checks. Only explicit completion can restart it.
 stopped.add(root.id);const write=root.setFlag(ID,'reactiveAutomationStopped',true);stopping.set(root.id,write);try{await write;}finally{if(stopping.get(root.id)===write)stopping.delete(root.id);}return true;
}
export function reactionCompleted(card){
 if(!authority()||!reactiveEnabled()||!card)return Promise.resolve();const {root}=reactiveScope(card);if(!root)return Promise.resolve();if(finishing.has(root.id))return finishing.get(root.id);
 const task=(async()=>{await stopping.get(root.id);if(flag(root,'manualDamageWorkflow')||flag(origin(root),'manualDamageWorkflow'))return;stopped.delete(root.id);if(flag(root,'reactiveAutomationStopped'))await root.setFlag(ID,'reactiveAutomationStopped',false);globalThis.Ugmuls55eAutomationNpcDamage?.resumeReactive?.(card);})().finally(()=>finishing.delete(root.id));finishing.set(root.id,task);return task;
}
const changed=(changes,key)=>Object.hasOwn(changes??{},'flags.'+ID+'.'+key)||Object.hasOwn(changes?.flags?.[ID]??{},key)||Object.hasOwn(changes??{},'flags.'+ID+'.-='+key)||Object.hasOwn(changes?.flags?.[ID]??{},'-='+key);
function completedChange(card,changes){
 if(!flag(card,'precisionAdjusting')&&changed(changes,'battleManeuver')&&flag(card,'battleManeuver')?.key==='precision')return true;
 if(card.type==='damage'&&changed(changes,'beguilingDefenses')&&Object.values(flag(card,'beguilingDefenses')??{}).some(r=>r.save&&r.taken===null))return true;
 if(card.type==='damage'&&changed(changes,'empoweredSpellSettled')&&flag(card,'empoweredSpellSettled'))return true;
 if(!flag(card,'cosmicOmenAdjusting')&&!flag(card,'guidedStrikeAdjusting')&&!flag(card,'seekingAdjusting')&&['countercharmUsed','guidedStrikeUsed','shieldReactionSettled','flashOfGenius','cosmicOmenUsed','bardicUsed','cuttingWords','seekingSpellUsed','darkOnesOwnLuck','fanaticalFocus','indomitable','disciplinedSurvivor','sharedResilience','homingStrikes','peerlessSkill','valorDefense','uncannyDodges','elementalRebukes'].some(k=>changed(changes,k)&&flag(card,k)))return true;
 let pending=pendingReactions.get(card);if(!pending)pendingReactions.set(card,pending=new Map());let completed=false;
 for(const [key,record]of [['sentinelPending','sentinelUsed'],['modifyMagicPending','modifyMagicUsed'],['bendLuckAdjusting','bendLuckUsed'],['restoreBalanceAdjusting','restoreBalanceUsed'],['steelDeflectAdjusting','steelDeflections'],['deflectPending','protectiveFields'],['protectiveFieldPending','protectiveFields']]){
  if(!changed(changes,key))continue;const signature=JSON.stringify(flag(card,record)??null);if(flag(card,key))pending.set(key,signature);else if(pending.has(key)){if(pending.get(key)!==signature)completed=true;pending.delete(key);}
 }
 return completed;
}

// Post-damage decisions are scoped to the reacting actor, never the damaged recipient.
// This keeps another helper's option alive when a defender passes.
export function damageReactionAllowed(card,actor){return card?.type!=='damage'||!values(flag(card,'damageReactionDeclined')).includes(actor?.uuid??actor);}
export function damageDecisionActors(card,user=game.user){
 if(card?.type!=='damage'||card.isContentVisible===false||flag(card,'pendingDamage')||!card.rolls?.length||isRollAdjustmentLocked(card))return [];
 const candidates=[
  ['bastion',bastionCandidates],['chainInvestment',chainResistanceCandidates],['superiorHunterDefense',defenseCandidates],
  ['uncanny',uncannyCandidates],['sentinel',globalThis.Ugmuls55eAutomationSentinel?.candidates],
  ['burningLife',globalThis.Ugmuls55eAutomationCrown?.candidates],['cutting',cuttingCandidates],
  ['protectiveField',fieldCandidates],['deflect',deflectCandidates],['parry',(c,u)=>[parryCandidate(c,u)].filter(Boolean)],
  ['songDefense',globalThis.Ugmuls55eAutomationSongDefense?.candidates],['projectedWard',globalThis.Ugmuls55eAutomationProjectedWard?.candidates]
 ];
 let alreadyStopped;
 const entries=candidates.flatMap(([feature,find])=>{
  if(!pauseAllowed(feature,card)){
   alreadyStopped??=!!flag(reactiveScope(card).root,'reactiveAutomationStopped');
   if(!alreadyStopped)return [];
  }
  return find?.(card,user)??[];
 });
 entries.push(...(globalThis.Ugmuls55eAutomationCustomReactions?.choices(card,'damage',user)??[]).map(choice=>({actor:choice.actorDocument})));
 return [...new Map(entries.filter(e=>damageReactionAllowed(card,e.actor)).map(e=>[e.actor.uuid,e.actor])).values()];
}
export async function declineDamageReactions(card,user=game.user){
 if(!authority()||!reactiveEnabled()||!user?.active)throw Error('A connected GM is required to decline damage reactions.');
 if(globalThis.Ugmuls55eAutomationCustomReactions?.busy(card))throw Error('Wait for the custom reaction to finish.');
 if(flag(card,'parryAdjusting')||flag(card,'superiorHunterDefensePending')||flag(card,'chainResistancePending')||flag(card,'protectiveFieldPending')||flag(card,'deflectPending')||flag(card,'cuttingAdjusting')||flag(card,'beguilingAdjusting')||flag(card,'sentinelPending')||flag(card,'modifyMagicPending'))throw Error('Wait for the damage reduction to finish.');
 const actors=damageDecisionActors(card,user);if(!actors.length)throw Error('No damage reaction is available to decline.');
 await card.setFlag(ID,'damageReactionDeclined',[...new Set([...values(flag(card,'damageReactionDeclined')),...actors.map(a=>a.uuid)])]);
 globalThis.Ugmuls55eAutomationChatRefresh?.card(card);
 await reactionCompleted(card);
}
export function renderDamageDecline(message,html){
 const root=html?.[0]??html;if(!root?.querySelectorAll)return;
 const entries=[{card:message,node:root},...values(root.querySelectorAll('.card-summary[data-message-id]')).filter(n=>!n.hidden).map(node=>({card:game.messages.get(node.dataset.messageId),node}))];
 for(const {card,node}of entries){
  for(const old of node.querySelectorAll(':scope > .rsa-damage-decline'))old.remove();
  if(!reactiveEnabled()||!damageDecisionActors(card).length)continue;
  const row=document.createElement('div');row.className='rsa-attack-actions rsa-damage-decline';
  const b=document.createElement('button');b.type='button';b.textContent='Decline Reaction';b.dataset.tooltip=game.user.isGM?'Decline all remaining damage reductions and continue automation.':'Decline your remaining damage reductions. Other players can still use theirs.';
  b.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();if(b.disabled)return;b.disabled=true;const gm=game.users.activeGM;
   if(gm&&gm.id!==game.user.id)game.socket.emit('module.'+ID,{action:'declineDamageReactions',card:card.id,user:game.user.id,gm:gm.id});
   else declineQueue(()=>declineDamageReactions(card)).catch(error=>ui.notifications.error(error.message)).finally(()=>globalThis.Ugmuls55eAutomationChatRefresh?.card(card));
  });row.append(b);node.append(row);
 }
}

export function isReactiveControl(node){return !!node?.closest?.('.rsa-damage-decline,.rsa-mirror-image,.rsa-unbreakable-majesty,.rsa-countercharm,.rsa-guided-strike,[data-rsa-shield],.rsa-sentinel-death,.rsa-modify-magic,.rsa-flash-actions,.rsa-restore-balance,.rsa-bend-luck,.rsa-bastion,.rsa-song-defense,.rsa-projected-ward,.rsa-burning-life,.rsa-cosmic-omen,.rsa-bardic-actions,.rsa-cutting-actions,[data-rsa-parry],.rsa-deflect-actions,.rsa-protective-field,.rsa-steel-deflect,.rsa-warding-flare,.rsa-defensive-duelist,.rsa-lucky,.rsa-mage-slayer,.rsa-deflect,[data-rsa-empowered],[data-rsa-weapon-feat],[data-rsa-seeking],[data-rsa-precision],.rsa-own-luck-actions,.rsa-focus-actions,.rsa-indomitable,.rsa-disciplinedSurvivor,.rsa-shared-resilience,.rsa-homing-actions,.rsa-peerless-actions,.rsa-valor-actions,.rsa-uncanny-actions,.rsa-chain-resistance,.rsa-superior-defense,.rsa-rebuke-actions,.rsa-beguiling,.rsa-instinctive-charm,.rsa-illusory-self');}
Hooks.once('init',()=>game.settings.register(ID,'reactiveAutoApply',{name:'Smart Damage and Effect Automation',hint:'Use your enabled auto-apply options, but pause damage and effects when a player or GM can use a supported roll adjustment or reaction, such as Bardic Inspiration, Metamagic, or Shield. After an adjustment, check whether automation can continue. Players can decline post-damage reductions; automation continues once remaining choices are resolved. The GM can decline for everyone or apply manually.',scope:'world',config:true,type:Boolean,default:false}));
Hooks.once('ready',()=>{
 globalThis.Ugmuls55eAutomationReactive={damageAllowed:damageReactionAllowed,declineDamage:declineDamageReactions,enabled:reactiveEnabled,stop:stopForReactions,completed:reactionCompleted,isControl:isReactiveControl};
 Hooks.on('createChatMessage',card=>{if(!authority()||!reactiveEnabled())return;live.add(card);if(['autoApplyCardDamage','autoApplySavedEffects','autoApplyHitEffects'].some(k=>game.settings.get(ID,k)===true)&&['attack','save','damage'].includes(card.type)){
  // Prime a stop immediately, before the normal short auto-apply scheduling
  // window. Capture Omen once on player-created cards before checking it.
  const probe=async()=>{await globalThis.Ugmuls55eAutomationCountercharm?.capture(card);await captureOmen(card);await captureBalance(card);await globalThis.Ugmuls55eAutomationLucky?.capture(card);await globalThis.Ugmuls55eAutomationDuelist?.capture(card);await globalThis.Ugmuls55eAutomationIllusorySelf?.capture(card);await globalThis.Ugmuls55eAutomationInstinctiveCharm?.capture(card);await stopForReactions(card);};probe().catch(console.error);
 }});
 Hooks.on('updateChatMessage',(card,changes)=>{if(!authority()||!reactiveEnabled())return;if(completedChange(card,changes)){reactionCompleted(card).catch(console.error);return;}if(live.has(card)&&(changed(changes,'bendLuckSnapshot')||changed(changes,'restoreBalanceSnapshot')||changed(changes,'cosmicOmenSnapshot')||Object.hasOwn(changes??{},'rolls'))&&!flag(card,'pendingDamage'))stopForReactions(card).catch(console.error);});
 Hooks.on('dnd5e.renderChatMessage',renderDamageDecline);
 game.socket.on('module.'+ID,packet=>{
  if(packet?.action==='declineDamageError'&&packet.user===game.user.id){ui.notifications.error(packet.error);globalThis.Ugmuls55eAutomationChatRefresh?.card(game.messages.get(packet.card));return;}
  if(packet?.action!=='declineDamageReactions'||!authority()||packet.gm!==game.user.id)return;
  const card=game.messages.get(packet.card),user=game.users.get(packet.user);if(!card||!user?.active)return;
  declineQueue(()=>declineDamageReactions(card,user)).catch(error=>game.socket.emit('module.'+ID,{action:'declineDamageError',card:card.id,user:user.id,error:error.message}));
 });
 Hooks.on('deleteChatMessage',card=>stopped.delete(card.id));
});
