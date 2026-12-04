import {hasEquivalentActiveEffect,regionOwnsEffect} from "./shared-activity-card.js";
import {regionManagesCardEffect} from "./region-library.js";
import {applyBardicGrant} from "./bardic-inspiration.js";
const MODULE_ID="ugmuls-5-5e-automation";
const hillsTumbleActivity=activity=>globalThis.Ugmuls55eAutomationHillsTumble?.activity(activity)===true,hillsTumbleTarget=actor=>globalThis.Ugmuls55eAutomationHillsTumble?.target(actor)===true;
const completed=new Set();
const pending=new Set();
export function isHuntersMarkActivity(activity) {
    const item=activity?.item;
    return item?.type==="spell"&&(item.identifier==="hunters-mark"||item.system?.identifier==="hunters-mark"||
        /^hunter['’]?s mark$/i.test(item.name?.trim()??""));
}

export function isBardicInspireActivity(activity) {
    const item=activity?.item;
    return activity?.type==="utility"&&item?.type==="feat"&&
        ((item.identifier??item.system?.identifier)==="bardic-inspiration"||/^bardic inspiration$/i.test(item.name?.trim()??""))&&
        activity.roll?.prompt!==true&&(!activity.roll?.formula||/^@scale\.bard\.inspiration(?:\.die)?$/.test(activity.roll.formula.trim()));
}
export function isMirrorImageActivity(activity){return activity?.type==='utility'&&activity.item?.type==='spell'&&(activity.item.identifier??activity.item.system?.identifier)==='mirror-image'&&activity.id==='dnd5eactivity000'&&activity.roll?.prompt!==true;}

function automaticBuffEnabled(activity){return hillsTumbleActivity(activity)||isMirrorImageActivity(activity)&&game.settings.get(MODULE_ID,'mirrorImageAutomation')===true||game.settings.get(MODULE_ID,'autoApplyBuffEffects')===true;}

export function teamTacticsActivity(activity){
    if(activity?.type!=="heal"||activity.item?.type!=="feat")return false;
    const identifier=activity.item.identifier??activity.item.system?.identifier;
    if(identifier==="team-tactics")return activity.id==="prA3XGTjuTOdIxOe";
    return identifier==="group-recovery"&&activity.id==="GKue41K0GkjUEzJk"&&
        Boolean((activity.applicableEffects??activity.effects)?.length);
}
export function healingBuffActivity(activity){if(teamTacticsActivity(activity))return true;const spirit=activity?.item?.getFlag?.(MODULE_ID,'spiritUnleash')??activity?.item?.flags?.[MODULE_ID]?.spiritUnleash;if(activity?.type==='heal'&&activity.item?.name==='Wayfarer Spirit'&&spirit?.effect)return true;return activity?.type==="heal"&&activity.item?.type==="spell"&&["heroism","regenerate"].includes(activity.item.identifier??activity.item.system?.identifier);}
export function manualBuffChoice(activity) { return globalThis.Ugmuls55eAutomationUmbral?.isActivation?.(activity) || globalThis.Ugmuls55eAutomationRevelation?.isActivation?.(activity) || globalThis.Ugmuls55eAutomationHex?.hexChoiceActivity?.(activity) || globalThis.Ugmuls55eAutomationTactics?.isTacticsChoice?.(activity) || globalThis.Ugmuls55eAutomationPrey?.isPreyChoice?.(activity) || globalThis.Ugmuls55eAutomationEpitome?.epitomeResistanceActivity?.(activity) || ["aura-of-elemental-shielding","aspect-of-the-wilds","superior-hunters-defense"].includes(activity?.item?.identifier ?? activity?.item?.system?.identifier) || /^aura of elemental shielding$/i.test(activity?.item?.name ?? ""); }
export function eligibleBuffActivity(activity) {
    if ((activity?.item?.identifier??activity?.item?.system?.identifier)==="avenging-angel"&&activity.id==="PUWfXLPucizXR8p0"&&game.settings.get(MODULE_ID,"avengingAngelAutomation")===true)return false;
    // Dao is an immediate offensive condition, applied once by its dedicated workflow.
    if ((activity?.item?.identifier??activity?.item?.system?.identifier)==="elemental-smite" && activity.id==="rsaGenieDaoApply") return false;
    // Elemental Shielding always requires a manual, mutually exclusive choice.
    if (manualBuffChoice(activity)) return false;
    // Utility activities have no attack/save or damage/healing roll to resolve.
    return (activity?.type === "utility"||healingBuffActivity(activity)) && ["spell","feat"].includes(activity.item?.type) &&
        !activity.damage?.parts?.length && (!activity.roll?.formula || isBardicInspireActivity(activity)||isMirrorImageActivity(activity)) && (!activity.target?.template?.type||teamTacticsActivity(activity));
}

export async function applyBuffEffects(message) {
    const tumble=hillsTumbleActivity(message?.getAssociatedActivity?.({scaled:true}));
    if ((!automaticBuffEnabled(message?.getAssociatedActivity?.({scaled:true}))) || !message?.id || completed.has(message.id) || pending.has(message.id)) return;
    if(message.getFlag?.(MODULE_ID,"manualDamageWorkflow")||message.getFlag?.(MODULE_ID,"manualEffectDecision"))return;
    if (message.getFlag?.(MODULE_ID,"targetsConfirmationPending") || message.getFlag?.(MODULE_ID,"targetsConfirmationCanceled")) return;
    const activity=message.getAssociatedActivity?.({scaled:true});
    if (!eligibleBuffActivity(activity)) return;
    const healingBuff=healingBuffActivity(activity);
    if(healingBuff&&!Array.from(message.getAssociatedRolls?.("healing")??[]).some(card=>card.rolls?.length&&!card.getFlag?.(MODULE_ID,"pendingDamage")))return;
    const effects=(await activity.getApplicableEffects?.() ?? []).filter(effect=>!regionManagesCardEffect(activity,effect));
    if (!effects.length) return;
    const decision=globalThis.Ugmuls55eAutomationEffectPolicy?.reason(activity,effects,null);if(decision){await globalThis.Ugmuls55eAutomationEffectPolicy.hold(message,decision);return;}
    const caster=message.getAssociatedActor?.();
    const mark=isHuntersMarkActivity(activity),inspire=isBardicInspireActivity(activity),pathGrave=globalThis.Ugmuls55eAutomationPathGrave?.curseActivity?.(activity)===true;
    if((mark||inspire||pathGrave||tumble)&&message.system.targets?.length!==1)return;
    const actors=new Map();
    const type=activity.target?.affects?.type;
    if (type === "self" || globalThis.Ugmuls55eAutomationMoonlight?.transport?.(activity)&&game.settings.get(MODULE_ID,"moonlightStepAutomation")===true) {
        if (caster) actors.set(caster.uuid,caster);
    } else {
        const recipients=await Promise.all((message.system.targets??[]).map(async target=>{
            const token=target.token?await fromUuid(target.token):null;
            return {token,actor:token?.actor??(target.actor?await fromUuid(target.actor):null)};
        }));
        let casterToken=message.speaker?.scene&&message.speaker?.token
            ? await fromUuid(`Scene.${message.speaker.scene}.Token.${message.speaker.token}`):null;
        if(!casterToken||casterToken.actor?.uuid!==caster?.uuid)casterToken=activity.getUsageToken?.();
        const casterDoc=casterToken?.document??casterToken??recipients.find(entry=>entry.actor?.uuid===caster?.uuid)?.token;
        const friendly=globalThis.CONST?.TOKEN_DISPOSITIONS?.FRIENDLY??1;
        const casterDisposition=casterDoc?.disposition??(caster?.type==="character"?friendly:null);
        for (const {token,actor} of recipients) {
            if (!actor || tumble&&!hillsTumbleTarget(actor)) continue;
            // Do not infer a no-save offensive effect as a buff. Self, explicit
            // allies, explicitly selected willing creatures, and friendly-disposition recipients are eligible.
            if(inspire&&actor.uuid===caster?.uuid)continue;
            if (tumble || healingBuff || mark || inspire || pathGrave || actor.uuid === caster?.uuid || type === "ally" || type === "willing" ||
                (type === "creature" && casterDisposition!=null && token && token.disposition === casterDisposition)) actors.set(actor.uuid,actor);
        }
    }
    if (!actors.size) return;
    if (!game.user.isGM && [...actors.values()].some(actor=>!actor.isOwner)) {
        ui.notifications.warn("A connected GM is required to automatically apply buffs to unowned targets.");return;
    }
    if (completed.has(message.id) || pending.has(message.id)) return;
    pending.add(message.id);
    try {
        if(healingBuff){await globalThis.Ugmuls55eAutomationNpcDamage?.waitForWorkflowAnimations?.(message);if(message.getFlag?.(MODULE_ID,"targetsConfirmationCanceled"))return;}
        // Reuse D&D5e's effect tray preparation: concentration dependencies,
        // activity overrides, scaling, duration, and refreshing existing buffs.
        const tray=document.createElement("effect-application");
        tray.chatMessage=message;
        if (typeof tray._applyEffectToActor !== "function") throw Error("D&D5e effect application API is unavailable.");
        for (const actor of actors.values()) for (const effect of effects) {
            // A prior partial attempt may already have applied this source.
            if(!inspire&&hasEquivalentActiveEffect(actor,effect)&&!globalThis.Ugmuls55eAutomationMoonlight?.transport?.(activity))continue;
            const tokens=await Promise.all((message.system.targets??[]).filter(target=>target.actor===actor.uuid||actors.size===1)
                .map(target=>target.token?fromUuid(target.token):null));
            if(tokens.some(token=>token?.actor?.uuid===actor.uuid&&regionOwnsEffect(token,effect)))continue;
            if(inspire){await applyBardicGrant(message,effect,actor,tray);continue;}
            const undo=globalThis.Ugmuls55eAutomationEffectUndo;
            if(undo)await undo.apply(message,message,effect,actor,tray);
            else await tray._applyEffectToActor(effect,actor);
        }
        completed.add(message.id);
        await message.update({[`flags.${MODULE_ID}.buffAutoApplied`]:true});
        Hooks.callAll("ugmuls55eAutomation.buffEffectsApplied",message);
    } finally {pending.delete(message.id);}
}

export function collapseAppliedBuffTray(message, html) {
    if (manualBuffChoice(message?.getAssociatedActivity?.({scaled:true}))) return;
    if(message.getFlag?.(MODULE_ID,"effectApplyReopened")&&!message.getFlag?.(MODULE_ID,"outcomeEffectsApplied")&&!message.getFlag?.(MODULE_ID,"buffAutoApplied")) {
        const root=html instanceof HTMLElement?html:html?.[0];
        for(const tray of root?.querySelectorAll("effect-application")??[])tray.open=true;
        return;
    }
    if (!message.getFlag?.(MODULE_ID,"buffAutoApplied")&&!message.getFlag?.(MODULE_ID,"outcomeEffectsApplied")) return;
    const root=html instanceof HTMLElement ? html : html?.[0];
    if (!root) return;
    for (const tray of root.querySelectorAll("effect-application")) tray.open=false;
}
function report(err) {
    console.error("Ugmuls 5.5e Automation | Buff automation failed:",err);
    ui.notifications.error("Could not automatically apply buffs. Use the card's Apply Effect control.");
}

async function requestBuffs(message) {
    if ((!automaticBuffEnabled(message?.getAssociatedActivity?.({scaled:true}))) || message?.author?.id !== game.user.id) return;
    const gm=game.users.activeGM;
    if (gm && gm.id !== game.user.id) {
        game.socket.emit(`module.${MODULE_ID}`,{action:"applyBuffEffects",messageId:message.id,userId:game.user.id,gmId:gm.id});
    } else await applyBuffEffects(message);
}

Hooks.once("init",()=>game.settings.register(MODULE_ID,"autoApplyBuffEffects",{
    name:"Effect Automation: Automatically Apply Buffs",
    hint:"Apply configured effects from non-rolling Utility spells/features to Self, Allies, selected Willing Creatures, or friendly targeted creatures. Hunter's Mark and Path to the Grave also apply to their single recorded target. Heroism and Regenerate apply their effects after initial healing rolls complete. Save and attack effects use their separate GM NPC & Damage options.",
    scope:"world",config:true,type:Boolean,default:true
}));
Hooks.once("ready",()=>{
    Hooks.on("dnd5e.renderChatMessage",collapseAppliedBuffTray);
    Hooks.on("dnd5e.postUseActivity",(activity,usage,results)=>{
        if (eligibleBuffActivity(activity)) setTimeout(()=>requestBuffs(results?.message).catch(report),0);
    });
    Hooks.on("ugmuls55eAutomation.targetsConfirmed",message=>requestBuffs(message).catch(report));
    for(const event of ["createChatMessage","updateChatMessage"])Hooks.on(event,card=>{
        if(card.type!=="healing"||!card.rolls?.length||card.getFlag?.(MODULE_ID,"pendingDamage"))return;
        const ref=card.system?.origin,message=typeof ref==="string"?game.messages.get(ref.replace(/^ChatMessage\./,"")):ref;
        if(healingBuffActivity(message?.getAssociatedActivity?.()))setTimeout(()=>requestBuffs(message).catch(report),0);
    });
    Hooks.on("deleteChatMessage",message=>completed.delete(message.id));
    game.socket.on(`module.${MODULE_ID}`,packet=>{
        if (packet?.action !== "applyBuffEffects" || !game.user.isGM || packet.gmId !== game.user.id || game.users.activeGM?.id !== game.user.id) return;
        const message=game.messages.get(packet.messageId),user=game.users.get(packet.userId);
        if (!user?.active || message?.author?.id !== user.id ||
            (!user.isGM && !message.getAssociatedActor?.()?.testUserPermission(user,"OWNER"))) return;
        applyBuffEffects(message).catch(report);
    });
});
