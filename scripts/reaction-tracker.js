const effectiveCombatant=(actor,combat=game.combat)=>globalThis.Ugmuls55eAutomationCompanions?.effectiveCombatant(actor,combat)??(combat?.started?Array.from(combat.combatants??[]).find(c=>c.actor?.uuid===actor?.uuid):null);
const ID="ugmuls-5-5e-automation",creating=new Set();
const enabled=()=>game.settings.get(ID,"reactionTracker")===true;
const customUses=new Map();
const customUse=(activity,data)=>{
    const tracked=customUses.get(data?.flags?.[ID]?.customReactionUse);
    return !!tracked&&tracked.activity.uuid===activity?.uuid;
};
export async function withCustomReactionUse(activity,request,spend,operation){
    const actor=activity.actor??activity.item.actor;
    let marker,usageId;
    customUses.set(request,{activity});
    try {
        if(spend&&reactionUsed(actor))throw Error("This creature has already used its Reaction.");
        if(spend&&enabled()&&game.combat?.started&&effectiveCombatant(actor)){
            marker=await reserveMarker(actor,request);
            if(!marker)throw Error("Could not reserve this creature’s Reaction.");
        }
        return await operation(id=>{usageId=id;});
    } finally {
        customUses.delete(request);
        if(marker?.getFlag?.(ID,"reactionUsage")===request){
            if(usageId)await marker.setFlag(ID,"reactionUsage",usageId);
            else await marker.update({disabled:true});
        }
    }
}
export function reactionUsed(actor,{ignoreCounterspell=false}={}) {
    const menacing=globalThis.Ugmuls55eAutomationRot?.menacingEffect(actor);if(menacing)return menacing;
    if(!actor||!game.combat?.started||!effectiveCombatant(actor))return;
    const reserved=!ignoreCounterspell&&globalThis.Ugmuls55eAutomationCounterspell?.reservation(actor);if(reserved)return reserved;
    return Array.from(actor?.effects??[]).find(effect=>!effect.disabled&&effect.active!==false&&!effect.duration?.expired&&effect.system?.expired!==true&&
        (effect.getFlag?.(ID,"reactionUsed")===true||effect.name==="Reaction - used"));
}
export function offTurn(activity) {
    const combat=game.combat,actor=activity?.actor??activity?.item?.actor;
    if(!combat?.started||!combat.combatant||!actor)return false;
    const token=activity.getUsageToken?.();const doc=token?.document??token;
    const combatants=Array.from(combat.combatants??[]);
    const tokens=doc?combatants.filter(entry=>entry.token?.uuid===doc.uuid):[];
    const matches=tokens.length?tokens:[effectiveCombatant(actor,combat)].filter(Boolean);
    return matches.length>0&&!matches.some(entry=>entry.id===combat.combatant.id);
}
function cleaveMessage(message){const data=message?.data??message,reference=data?.system?.origin,origin=typeof reference==="string"?game.messages?.get?.(reference):reference;return !!(data?.flags?.[ID]?.cleaveSource||origin?.getFlag?.(ID,"cleaveSource"));}
function manualActivity(activity,message) {
    return !cleaveMessage(message)&&["spell","weapon","feat"].includes(activity?.item?.type)&&!message?.data?.flags?.[ID]?.regionTriggered&&!message?.data?.flags?.[ID]?.riderTriggered;
}
export function reactionActivity(activity) {
    if(globalThis.Ugmuls55eAutomationLegendaryAction?.isUse(activity))return false;
    // Hill's Tumble is part of its triggering hit, including an Opportunity
    // Attack. Its separate utility use must not spend a second Reaction.
    if(activity?.item?.type==='feat'&&(activity.item.identifier??activity.item.system?.identifier)==='hills-tumble'&&activity.item.system?.source?.rules!=='2014')return false;
    // Exploding an undead under the wizard's control is explicitly free of a Reaction.
    if((activity?.item?.identifier??activity?.item?.system?.identifier)==='rsa-extinguish-undead'&&activity.item.flags?.[ID]?.extinguishUndead?.owned===true)return false;
    // Searing Vengeance is a no-action rescue, even on another creature’s turn.
    if(activity?.item?.type==="feat"&&(activity.item.identifier??activity.item.system?.identifier)==="searing-vengeance")return false;
    const actor=activity?.actor??activity?.item?.actor;
    if(!actor||!game.combat?.started||!effectiveCombatant(actor))return false;
    return String(activity?.activation?.type??"").startsWith("reaction")||(offTurn(activity)&&activity?.activation?.type!=="bonus");
}
export function allowReactionUse(activity,usage,dialog,message) {
    if(customUse(activity,message?.data))return;
    if(!enabled()||!manualActivity(activity,message)||!reactionActivity(activity))return;
    const actor=activity.actor??activity.item.actor;
    if(reactionUsed(actor,{ignoreCounterspell:globalThis.Ugmuls55eAutomationCounterspell?.ownsReservation(activity,message)===true})||creating.has(actor.uuid)) {
        ui.notifications.warn("Reaction already used. Disable or delete Reaction - used to act again.");return false;
    }
}
export async function recordReactionUse(activity,usage,results) {
    const message=results?.message,actor=activity?.actor??activity?.item?.actor;
    if(customUse(activity,message))return;
    if(!enabled()||!message||message.getFlag?.(ID,"cleaveSource")||message.getFlag?.(ID,"regionTriggered")||message.getFlag?.(ID,"riderTriggered")||!manualActivity(activity,{})||!reactionActivity(activity)||!actor?.isOwner||reactionUsed(actor,{ignoreCounterspell:globalThis.Ugmuls55eAutomationCounterspell?.ownsReservation(activity,{data:{flags:message.flags}})===true})||creating.has(actor.uuid))return;
    return reserveMarker(actor,message.id);
}
async function reserveMarker(actor,usageId){
    if(creating.has(actor.uuid))return;
    creating.add(actor.uuid);
    try {
        const data={name:"Reaction - used",img:"icons/svg/clockwork.svg",disabled:false,transfer:false,
            duration:{rounds:1,expiry:"sourceStart"},start:CONFIG.ActiveEffect.documentClass.getEffectStart(),
            system:{changes:[],origin:{actor:actor.uuid}},flags:{[ID]:{reactionUsed:true,reactionUsage:usageId}}};
        // Return only a newly reserved marker, so simultaneous features cannot claim the same Reaction.
        if(globalThis.Ugmuls55eAutomationResources?.reuseMarker)return await globalThis.Ugmuls55eAutomationResources.reuseMarker(actor,data,"reactionUsed");
        return (await actor.createEmbeddedDocuments("ActiveEffect",[data]))?.[0]??null;
    } finally {creating.delete(actor.uuid);}
}

export function allowReactionAttack(config,dialog,message) {
    const activity=config?.subject;if(cleaveMessage(message))return;
    if(globalThis.Ugmuls55eAutomationLegendaryAction?.isUse(activity))return;
    if(!enabled()||activity?.type!=="attack"||!offTurn(activity))return;
    const used=reactionUsed(activity.actor??activity.item?.actor);if(!used)return;
    const origin=message?.data?.system?.origin;
    const source=typeof origin==="string"?game.messages?.get(origin.replace(/^ChatMessage\./,"")):origin;
    if(customUse(activity,source))return;
    if((source?.id??(typeof origin==="string"?origin:origin?.id))===used.getFlag?.(ID,"reactionUsage"))return;
    ui.notifications.warn("Reaction already used. Disable or delete Reaction - used to attack again.");return false;
}
Hooks.once("init",()=>game.settings.register(ID,"reactionTracker",{name:"Reaction Tracker",
    hint:"For all participants in active combat: reaction activities, plus manual action spell, weapon and feature uses outside your combat turn, mark Reaction - used and block further reactions. Disable/delete to override; expires at your turn start. Saves and automated Region triggers remain available.",scope:"world",config:true,type:Boolean,default:true}));
Hooks.once("ready",()=>{
    Hooks.on("dnd5e.preUseActivity",allowReactionUse);
    Hooks.on("dnd5e.postUseActivity",(activity,usage,results)=>{const task=recordReactionUse(activity,usage,results);globalThis.Ugmuls55eAutomationPendingCast?.track(results?.message,task);task.catch(err=>console.error("Ugmuls 5.5e Automation | Reaction tracking failed:",err));});
    Hooks.on("dnd5e.preRollAttackV2",allowReactionAttack);
});
