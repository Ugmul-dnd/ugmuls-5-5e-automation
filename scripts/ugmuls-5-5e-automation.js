import './hills-tumble.js';
import './elemental-adept.js';
import './mage-slayer.js';
import './lucky.js';
import './defensive-duelist.js';
import './weapon-feats.js';
import {latestIndexedMessage} from './chat-message-index.js';
import './initiative-prompt.js';
import './uncanny-metabolism.js';
import "./conjure-animals-movement.js";
import "./conjure-animals.js";
import "./conjure-elemental.js";
import "./wild-shape-flow.js";
import "./wild-shape-concentration.js";
import "./beast-spells.js";
import "./druid-damage.js";
import "./moonlight-step.js";
import "./land-rest.js";
import "./natural-recovery.js";
import "./arcane-recovery.js";
import "./spell-mastery.js";
import "./signature-spells.js";
import "./sorcerous-restoration.js";
import "./font-of-magic.js";
import "./natures-sanctuary.js";
import "./lands-aid.js";
import "./wrath-of-the-sea.js";
import "./oceanic-gift.js";
import "./starry-form.js";
import "./cosmic-omen.js";
import "./life-transfer.js";
import "./reanimator-summon.js";
import "./faerie-fire.js";
import "./guiding-bolt.js";
import "./guided-precision.js";
import "./steel-deflect.js";
import "./companion-turns.js";
import "./armorer-weapons.js";
import "./alchemical-eruption.js";
import "./alchemical-savant.js";
import "./experimental-elixir.js";
import "./spell-storing-item.js";
import "./grave-touched.js";
import "./form-of-dread.js";
import "./semblance-of-life.js";
import "./fiendish-resilience.js";
import "./dark-ones-own-luck.js";
import "./dark-ones-blessing.js";
import "./searing-rescue.js";
import "./searing-vengeance.js";
import "./celestial-resilience.js";
import "./radiant-soul.js";
import "./beguiling-defenses.js";
import "./fey-steps.js";
import "./thought-shield.js";
import "./creature-regeneration.js";
import "./create-thrall.js";
import "./thrall-hex.js";
import "./clairvoyant-combatant.js";
import "./psychic-spells.js";
import "./chain-investment.js";
import "./lifedrinker.js";
import "./hex-choice.js";
import "./frozen-haunt.js";
import "./chilling-retribution.js";
import "./fount-of-moonlight.js";
import "./automatic-healing.js";
import "./fortifying-soul.js";
import "./modify-magic.js";
import "./path-to-the-grave.js";
import "./sentinel-at-deaths-door.js";
import "./divine-reaper.js";
import "./mind-magic.js";
import "./blessed-healer.js";
import "./psychic-defenses.js";
import "./psionic-sorcery.js";
import "./revelation-in-flesh.js";
import "./warping-implosion.js";
import "./restore-balance.js";
import "./bastion-of-law.js";
import "./trance-of-order.js";
import "./clockwork-cavalcade.js";
import "./preserve-life.js";
import "./supreme-healing.js";
import "./invoke-duplicity.js";
import "./guided-strike.js";
import "./countercharm.js";
import "./superior-inspiration.js";
import "./spirits-from-beyond.js";
import "./empowered-channeling.js";
import "./inspired-eclipse.js";
import "./lunar-vitality.js";
import "./blessing-of-moonlight.js";
import "./words-of-creation.js";
import "./tandem-footwork.js";
import "./leading-evasion.js";
import "./commanded.js";
import "./mantle-of-majesty.js";
import "./unbreakable-majesty.js";
import "./mirror-image.js";
import "./strength-of-the-grave.js";
import "./beasts-of-ill-omen.js";
import "./umbral-form.js";
import "./crown-of-spellfire.js";
import "./wild-magic.js";
import "./tamed-surge.js";
import "./wild-surge-effects.js";
import "./bend-luck.js";
import "./sculpt-spells.js";
import "./hunters-rime.js";
import "./biting-cold.js";
import "./frigid-explorer.js";
import "./ancient-might.js";
import "./rot-and-violence.js";
import "./hungering-might.js";
import "./hollow-wrath-aura.js";
import "./misty-wanderer.js";
import "./beguiling-twist.js";
import "./fey-dreadful-strikes.js";
import "./stalkers-flurry.js";
import "./dread-ambusher.js";
import "./bestial-fury.js";
import "./superior-hunters-prey.js";
import "./superior-hunters-defense.js";
import "./ranger-rest-options.js";
import "./hunter-defensive-tactics.js";
import "./ranger-base.js";
import "./focused-strike.js";
import "./elemental-attunement.js";
import "./epitome-stride.js";
import "./epitome-resistance.js";
import "./elemental-strikes.js";
import "./physicians-touch.js";
import "./hand-of-harm.js";
import "./open-hand-technique.js";
import "./flurry-of-blows.js";
import "./disciplined-survivor.js";
import "./downed-status-compat.js";
import "./deflect-attacks.js";
import "./vitality-surge.js";
import "./rage-of-the-wilds.js";
import "./mindless-rage.js";
import "./relentless-rage.js";
import "./primal-knowledge.js";
import "./indomitable-might.js";
import "./shared-resilience.js";
import "./banneret.js";
import "./negative-damage-display.js";
import "./arcane-shot-effects.js";
import "./survivor.js";
import "./simple-cover-compat.js";
import "./studied-attacks.js";
import "./indomitable.js";
import "./critical-button-highlight.js";
import "./protective-field.js";
import "./telekinetic-thrust.js";
import "./psionic-strike.js";
import "./terrify.js";
import "./thiefs-reflexes.js";
import "./rend-mind.js";
import "./homing-strikes.js";
import "./death-strike.js";
import "./envenom-weapons.js";
import "./assassinate.js";
import "./evasion.js";
import "./uncanny-dodge.js";
import "./cunning-strike.js";
import "./avenging-angel.js";
import "./vow-of-enmity.js";
import "./holy-nimbus.js";
import "./sacred-weapon.js";
import "./smite-protection.js";
import "./elemental-rebuke.js";
import "./genie-elemental-smite.js";
import "./aura-grid.js";
import "./genie-shielding.js";
import "./wild-aspect.js";
import "./paladin-auras.js";
import "./arcane-firearm.js";
import "./arcane-jolt.js";
import "./flash-of-genius.js";
import "./revenant-glare.js";
import "./monster-swallow.js";
import "./infernal-wounds.js";
import "./monster-source-turn-damage.js";
import "./inactive-effect-cleanup.js";
import "./hit-effect-reapply.js";
import "./reactive-automation.js";
import "./monster-auras.js";
import {getRegionSpellTable,resolveRegionTriggerActivity,isRegionInitialActivity,buildRegionDamageSpellData,usesInitialRegionSaves} from "./region-library.js";
// ============================================================
// Ugmuls 5.5e Automation
// Installed module version is reported at ready from module metadata.
// Foundry VTT v14 / D&D5e 6.0.5+ (tested with 6.0.6)
//
// Features:
// - Multiple activity triggers per spell
// - Multiple events per trigger
// - Per-trigger targeting
// - Optional Once Per Turn limiter
// - Native D&D5e Region Active Effects
// - tokenEnter delayed-attachment workaround
// - Skip all activity triggers for hidden/dead/defeated/0 HP tokens
// ============================================================

const MODULE_ID = "ugmuls-5-5e-automation";
const SETTING_KEY = "spellTable";

import { appendSharedTarget, createEventQueue, describeTarget, getSharedCardKey, hostileDisposition, mergeTargets, isEligibleTarget, regionEffectDispositions, resolveRegionCaster }
    from "./shared-activity-card.js";
import { MOVEMENT_EVENTS, recordMovementDamage, registerMovementDamageHooks } from "./movement-damage.js";
import { ensureGuardianSlowSource, resolveRegionEffect } from "./starter-spells.js";
import { promptTargetSave, registerSavePromptHooks } from "./save-prompts.js";

const sharedCardHistory = new Map();
const pendingCastAllowances = new Map();
const enqueueRegionEvent = createEventQueue();


// ============================================================
// ONCE-PER-TURN HISTORY
// ============================================================

const oncePerTurnHistory =
    new Set();


console.log(
    "Ugmuls 5.5e Automation | Main automation script loaded"
);


// ============================================================
// INIT
// ============================================================

Hooks.once("init", () => {
    game.settings.register(MODULE_ID, "promptForSaveOnRegionTriggers", {
        name: "Prompt for Save on Region Triggers",
        hint: "Open saving throw dialogs for affected token owners when Region Save activities trigger. NPCs use the active GM. Applies to Region triggers only.",
        scope: "world",
        config: true,
        type: Boolean,
        default: true
    });

    game.settings.register(
        MODULE_ID,
        SETTING_KEY,
        {
            name:
                "Ugmuls 5.5e Automation - Spell Table",

            hint:
                "Configured spells used by Ugmuls 5.5e Automation.",

            scope:
                "world",

            config:
                false,

            type:
                Object,

            default:
                {}
        }
    );


    console.log(
        "Ugmuls 5.5e Automation | Settings registered"
    );
});


// ============================================================
// BUILD ONCE-PER-TURN KEY
// ============================================================

function getOncePerTurnKey(
    trigger,
    targetToken,
    event
) {

    const combat =
        event?.data?.combat ??
        game.combat;


    if (!combat) {
        return null;
    }


    const round =
        event?.data?.round ??
        combat.round;


    const turn =
        event?.data?.turn ??
        combat.turn;


    if (
        round == null ||
        turn == null
    ) {

        return null;
    }


    return [
        combat.id,
        round,
        turn,
        targetToken.id,
        trigger.id
    ].join("|");
}


// ============================================================
// TARGETING CHECK
// ============================================================

function passesTargeting(
    targeting,
    casterToken,
    targetToken
) {

    switch (targeting) {


        case "everyone":

            return true;


        case "excludeFriendlies":

            if (!casterToken) {
                return true;
            }


            if (
                casterToken.id ===
                targetToken.id
            ) {
                return false;
            }


            if (
                casterToken.document.disposition ===
                targetToken.document.disposition
            ) {
                return false;
            }


            return true;


        case "friendliesOnly":

            if (!casterToken) {
                return false;
            }


            return (
                casterToken.document.disposition ===
                targetToken.document.disposition
            );


        case "hostilesOnly":

            if (!casterToken) {
                return false;
            }


            if (
                casterToken.id ===
                targetToken.id
            ) {
                return false;
            }


            return (
                casterToken.document.disposition !==
                targetToken.document.disposition
            );


        default:

            console.warn(
                "Ugmuls 5.5e Automation | Unknown targeting mode:",
                targeting
            );

            return false;
    }
}


// ============================================================
// REGION ACTIVITY EVENT HANDLER
// ============================================================

function handleRegionEvent(context) {
    // Activity use temporarily changes user targets. Serialize events so those
    // changes and shared-card creation cannot race on this client.
    const combat = context.event?.data?.combat ?? game.combat;
    const event = {
        ...context.event,
        name: context.event?.name,
        data: {
            ...context.event?.data,
            combat,
            round: context.event?.data?.round ?? combat?.round,
            turn: context.event?.data?.turn ?? combat?.turn
        }
    };
    return enqueueRegionEvent(() => executeRegionEvent({ ...context, event }));
}

async function executeRegionEvent({
    event,
    region,
    scene,
    behavior,
    triggerId
}) {

    // --------------------------------------------------------
    // TRIGGERING TOKEN
    // --------------------------------------------------------

    const targetDoc =
        event?.data?.token;


    if (!targetDoc) {

        console.warn(
            "Ugmuls 5.5e Automation | Region event had no token.",
            event
        );

        return;
    }


    // A summoned aura's own source token is inside its native Emanation.
    if (targetDoc.uuid === region.flags?.[MODULE_ID]?.excludedToken) return;

    const targetToken =
        targetDoc.object;


    if (!targetToken) {

        console.warn(
            "Ugmuls 5.5e Automation | Triggering TokenDocument had no canvas Token."
        );

        return;
    }


    // ========================================================
    // SKIP ALL EVENTS FOR EXCLUDED TARGETS
    // ========================================================

    if (
        !isEligibleTarget(targetDoc)
    ) {

        console.log(
            `Ugmuls 5.5e Automation | Skipping ${event.name} for hidden/dead/defeated/0 HP token "${targetToken.name}".`
        );

        return;
    }


    // --------------------------------------------------------
    // ORIGINATING SPELL
    // --------------------------------------------------------

    const itemUUID =
        region.flags?.dnd5e?.item;


    if (!itemUUID) {

        console.warn(
            "Ugmuls 5.5e Automation | Region has no dnd5e.item UUID."
        );

        return;
    }


    const spell =
        await fromUuid(
            itemUUID
        );


    if (!spell) {

        console.warn(
            "Ugmuls 5.5e Automation | Could not resolve originating spell:",
            itemUUID
        );

        return;
    }


    // --------------------------------------------------------
    // CURRENT CONFIG
    // --------------------------------------------------------

    const spellTable =
        getRegionSpellTable() ?? {};


    const config =
        spellTable[
            spell.name
        ];


    if (!config) {
        return;
    }


    if (
        config.enabled ===
        false
    ) {
        return;
    }


    // --------------------------------------------------------
    // FIND THIS TRIGGER
    // --------------------------------------------------------

    const triggers =
        Array.isArray(
            config.triggers
        )
            ? config.triggers
            : [];


    let trigger =
        triggers.find(
            entry =>
                entry.id ===
                triggerId
        );


    if (!trigger) {

        console.warn(
            `Ugmuls 5.5e Automation | Could not find trigger "${triggerId}" for "${spell.name}".`
        );

        return;
    }


    // --------------------------------------------------------
    // VERIFY EVENT
    // --------------------------------------------------------

    const conjuredAnimals = (spell.identifier ?? spell.system?.identifier) === "conjure-animals" &&
        spell.system?.source?.rules !== "2014";
    // A creature walking around inside (or leaving) the pack is not a damage
    // condition. Entry remains valid; pack movement has its own source event.
    // Ignore a legacy movement-damage checkbox for this save-based spell.
    if (conjuredAnimals) {
        if (["tokenMoveWithin", "tokenMoveOut"].includes(event.name)) return;
        if (trigger.movementDamage) trigger = {...trigger, movementDamage:false};
    }

    // Moving the pack can affect a stationary creature that never entered or
    // moved within the Region. Route this exact attached-pack event through the
    // existing target/turn/shared-card workflow independently of core behaviors.
    const packMovement = event.name === "conjuredAnimalsMove" &&
        region.flags?.[MODULE_ID]?.conjuredAnimalsToken === event.data?.pack &&
        (spell.identifier ?? spell.system?.identifier) === "conjure-animals";
    const cast = event.data?.initialCast;
    const castActivity = cast?.getAssociatedActivity?.();
    const initialCast = cast && cast.author?.id===game.user.id &&
        game.messages.get(cast.id)===cast &&
        (game.user.isGM||spell.actor?.testUserPermission?.(game.user,"OWNER")) &&
        usesInitialRegionSaves(castActivity,config) && castActivity.item?.uuid===spell.uuid &&
        !cast.getFlag?.(MODULE_ID,"targetsConfirmationPending") &&
        !cast.getFlag?.(MODULE_ID,"targetsConfirmationCanceled") &&
        cast.system.targets?.some(target=>target.token===targetDoc.uuid) &&
        targetDoc.testInsideRegion(region);
    if(cast&&!initialCast)return;

    // The caster runs normal activities on their own actor. GM-only document
    // setup and movement accounting remain separate from activity execution.
    const casterUserId = region.flags?.[MODULE_ID]?.casterUserId;
    const casterUser = casterUserId ? game.users?.get?.(casterUserId) : null;
    const casterCanUse = casterUser?.active && spell.actor?.testUserPermission?.(casterUser, "OWNER");
    // Summoned guardian behaviors contain GM-only script data. Keep their
    // activity execution on the active GM; prompt routing still selects owners.
    const executor = region.flags?.[MODULE_ID]?.guardianToken ? game.users?.activeGM
        : !trigger.movementDamage && casterCanUse ? casterUser : game.users?.activeGM;
    if (!initialCast&&(executor ? executor.id !== game.user.id : !game.user.isGM)) return;

    if (
        trigger.movementDamage
            ? !MOVEMENT_EVENTS.includes(event.name)
            : !packMovement && (!Array.isArray(trigger.events) || !trigger.events.includes(event.name))
    ) {

        return;
    }


    // --------------------------------------------------------
    // CASTER
    // --------------------------------------------------------

    const casterUUID =
        region.flags?.dnd5e?.origin;


    let casterTokenDoc =
        null;


    if (
        casterUUID
    ) {

        try {

            casterTokenDoc =
                await fromUuid(
                    casterUUID
                );

        }

        catch (err) {

            console.warn(
                "Ugmuls 5.5e Automation | Failed resolving caster token:",
                casterUUID,
                err
            );
        }
    }


    const casterToken =
        casterTokenDoc?.object ??
        null;


    // --------------------------------------------------------
    // TARGETING
    // --------------------------------------------------------

    if(config.initialRegionSaves&&(initialCast||trigger.targeting==="hostilesOnly")){
        const source=await resolveRegionCaster(region,spell);
        if(!source||source.uuid===targetDoc.uuid||targetDoc.disposition!==hostileDisposition(source))return;
    } else if (
        !passesTargeting(
            trigger.targeting,
            casterToken,
            targetToken
        )
    ) {

        return;
    }


    // ========================================================
    // ONCE PER TURN
    // ========================================================

    let turnKey =
        null;


    if (
        !trigger.movementDamage && trigger.oncePerTurn === true
    ) {

        turnKey =
            getOncePerTurnKey(
                trigger,
                targetToken,
                event
            );


        if (
            turnKey &&
            oncePerTurnHistory.has(
                turnKey
            )
        ) {

            console.log(
                `Ugmuls 5.5e Automation | Once Per Turn blocked "${spell.name}" → "${trigger.name}" for ${targetToken.name}.`,
                {
                    event:
                        event.name,

                    key:
                        turnKey
                }
            );

            return;
        }
    }


    // --------------------------------------------------------
    // ACTIVITY
    // --------------------------------------------------------

    const activity = resolveRegionTriggerActivity(trigger,spell,region);


    if (!activity) {

        console.warn(
            `Ugmuls 5.5e Automation | Activity "${trigger.activity}" not found on "${spell.name}".`
        );


        ui.notifications.warn(
            `${spell.name}: Activity "${trigger.activity}" not found.`
        );

        return;
    }


    // --------------------------------------------------------
    // REUSE THIS TURN'S ACTIVITY CARD
    // --------------------------------------------------------

    if (trigger.movementDamage) {
        try {
            const activeGM = game.users?.activeGM;
            if (!game.user.isGM || (activeGM && activeGM.id !== game.user.id)) return;
            await recordMovementDamage({ trigger, spell, region, event, activity });
        } catch (err) {
            console.error("Ugmuls 5.5e Automation | Movement damage tracking failed:", err);
            ui.notifications.error(`${spell.name}: ${err.message}`);
        }
        return;
    }


    const sharedKey = getSharedCardKey(trigger, spell, region, event, game.combat) ??
        (initialCast&&trigger.shareCardPerTurn ? JSON.stringify([cast.id,region.uuid,trigger.id]) : null);
    const sharedMessage = sharedKey
        ? game.messages.get(sharedCardHistory.get(sharedKey)) ??
            latestIndexedMessage("sharedCardKeys",sharedKey)
        : null;

    if (sharedMessage) {
        try {
            const isNewTarget = !sharedMessage.system.targets?.some(target => target.token === targetDoc.uuid);
            await appendSharedTarget(sharedMessage, describeTarget(targetDoc));
            if (isNewTarget) await promptTargetSave(sharedMessage, targetDoc, trigger);
            if (turnKey) oncePerTurnHistory.add(turnKey);
            console.log(`Ugmuls 5.5e Automation | Added "${targetToken.name}" to this turn's shared card for "${spell.name}".`);
        } catch (err) {
            console.error("Ugmuls 5.5e Automation | Could not add shared-card target:", err);
            ui.notifications.error(`${spell.name}: could not add target to shared card. Check F12 console.`);
        }
        return;
    }

    // --------------------------------------------------------
    // PRESERVE TARGETS
    // --------------------------------------------------------

    const oldTargets =
        Array.from(
            game.user.targets
        );


    targetToken.setTarget(
        true,
        {
            user:
                game.user,

            releaseOthers:
                true
        }
    );


    // --------------------------------------------------------
    // MARK ONCE PER TURN BEFORE EXECUTION
    // --------------------------------------------------------

    if (
        turnKey
    ) {

        oncePerTurnHistory.add(
            turnKey
        );
    }


    try {

        // ----------------------------------------------------
        // CAST LEVEL
        // ----------------------------------------------------

        const castLevel =
            region.flags?.dnd5e?.spellLevel ??
            spell.system.level;


        console.log(
            `Ugmuls 5.5e Automation | Running "${trigger.activity}" for "${spell.name}" → "${trigger.name}" on ${targetToken.name}.`,
            {
                event:
                    event.name,

                round:
                    event?.data?.round ??
                    game.combat?.round,

                turn:
                    event?.data?.turn ??
                    game.combat?.turn,

                oncePerTurn:
                    trigger.oncePerTurn ===
                    true
            }
        );


        // ----------------------------------------------------
        // EXECUTE ORIGINAL ACTIVITY
        // ----------------------------------------------------

        const damageData=trigger.damageOnly?buildRegionDamageSpellData(activity):null;
        const triggerItem=damageData?new CONFIG.Item.documentClass(damageData,{parent:activity.actor??spell.actor}):null;
        triggerItem?.prepareFinalAttributes?.();
        const triggerActivity=triggerItem?.system.activities.get(activity.id)??activity;
        const results = await triggerActivity.use(
            {
                ...((damageData||trigger.preserveCastScaling||region.flags?.[MODULE_ID]?.conjuredAnimalsToken&&trigger.preserveCastScaling!==false)?{scaling:Math.max(0,Number(castLevel)-Number(spell.system.level))}:{}),
                consume:
                    false,

                spell: {
                    slot:
                        `spell${castLevel}`
                },

                concentration: {
                    begin:
                        false
                },

                create: {
                    measuredTemplate:
                        false
                },

                subsequentActions:
                    true
            },

            {
                configure:
                    false
            },
            {
                data: {
                    system: { targets: [describeTarget(targetDoc)] },
                    flags: { ...(damageData?{dnd5e:{item:{data:damageData}}}:{}), [MODULE_ID]: { regionTriggered: true,sourceRegion:region.uuid,
                        ...(() => {
                            const origin=game.messages.get(region.getFlag?.(MODULE_ID,"metamagicOrigin"));
                            const meta=origin?.getFlag?.(MODULE_ID,"metamagic"),transmuted=origin?.getFlag?.(MODULE_ID,"transmutedSpell");
                            return meta?{metamagic:{...meta,careful:[]},...(transmuted?{transmutedSpell:transmuted}:{})}:{};
                        })(),
                        ...(sharedKey ? { sharedCardPerTurn: true, sharedCardKeys: [sharedKey] } : {}) } }
                }
            }
        );

        if (results?.message?.id) await promptTargetSave(results.message, targetDoc, trigger);

        if (sharedKey) {
            if (results?.message?.id) {
                sharedCardHistory.set(sharedKey, results.message.id);
            } else {
                // Canceled or prevented usage must be allowed to retry.
                if (turnKey) oncePerTurnHistory.delete(turnKey);
                console.warn("Ugmuls 5.5e Automation | Shared activity use produced no chat card; no allowance recorded.");
            }
        }

    }

    catch (err) {

        if (
            turnKey
        ) {

            oncePerTurnHistory.delete(
                turnKey
            );
        }


        console.error(
            `Ugmuls 5.5e Automation | "${spell.name}" / "${trigger.name}" failed:`,
            err
        );


        ui.notifications.error(
            `${spell.name} Region automation failed. Check F12 console.`
        );
    }

    finally {

        // ----------------------------------------------------
        // RESTORE TARGETS
        // ----------------------------------------------------

        targetToken.setTarget(
            false,
            {
                user:
                    game.user
            }
        );


        for (
            const token
            of oldTargets
        ) {

            token.setTarget(
                true,
                {
                    user:
                        game.user,

                    releaseOthers:
                        false,

                    groupSelection:
                        true
                }
            );
        }
    }
}


// ============================================================
// EXPOSE API
// ============================================================

globalThis.Ugmuls55eAutomation = {
    handleRegionEvent
};


// ============================================================
// READY
// ============================================================

Hooks.once("ready", () => {
    registerMovementDamageHooks(enqueueRegionEvent);
    registerSavePromptHooks();

    // Visibility controls the overlay without disabling Region behaviors.
    // Pre-creation runs on the creating client, including a player caster.
    Hooks.on("preCreateRegion", region => {
        const itemUUID = region.flags?.dnd5e?.item;
        if (!itemUUID) return;
        const item = fromUuidSync(itemUUID, { strict: false });
        const config = item ? getRegionSpellTable()?.[item.name] : null;
        if (config?.hideRegionFromPlayers === true) {
            region.updateSource({ visibility: CONST.REGION_VISIBILITY.GAMEMASTER });
        }
    });

    // A normal cast creates its usage card before placing the Region. Unlike
    // activity uses initiated by our event handler, that card wasn't previously
    // registered in sharedCardHistory. Seed it once the cast exposes its Regions.
    Hooks.on("dnd5e.postUseActivity", (activity, usage, results) => {
        const spell = activity?.item;
        const message = results?.message;
        if (!spell || !message?.id || !results?.templates?.length || message.getFlag?.(MODULE_ID,"regionPlacementOnly")) return;
        const config = getRegionSpellTable()?.[spell.name];
        if (!config || config.enabled === false) return;
        const event = { data: { combat: game.combat, round: game.combat?.round, turn: game.combat?.turn } };
        const registrations = [];
        const sharedCardKeys = [];
        for (const trigger of config.triggers ?? []) {
            if (!trigger.shareCardPerTurn || trigger.movementDamage) continue;
            for (const region of results.templates) {
                if(!isRegionInitialActivity(trigger,activity,region))continue;
                const key = getSharedCardKey(trigger, spell, region, event, game.combat);
                if (!key) continue;
                if(trigger.shareInitialCard!==false){sharedCardHistory.set(key, message.id);sharedCardKeys.push(key);}
                registrations.push(trigger);
            }
        }
        if (!registrations.length) return;
        // The hook does not await us, so register the card synchronously above;
        // serialize its metadata and limiter updates with later Region events.
        enqueueRegionEvent(async () => {
            if(sharedCardKeys.length)await message.update({
                [`flags.${MODULE_ID}.sharedCardPerTurn`]: true,
                [`flags.${MODULE_ID}.sharedCardKeys`]: sharedCardKeys
            });
            if (message.getFlag?.(MODULE_ID, "targetsConfirmationPending")) {
                pendingCastAllowances.set(message.id, { registrations, event });
                return;
            }
            for (const trigger of registrations) {
                if (!trigger.oncePerTurn) continue;
                for (const descriptor of message.system.targets ?? []) {
                    const token = descriptor.token ? await fromUuid(descriptor.token) : null;
                    if (!token?.id) continue;
                    const key = getOncePerTurnKey(trigger, token, event);
                    if (key) oncePerTurnHistory.add(key);
                }
            }
        }).catch(err => {
            console.error("Ugmuls 5.5e Automation | Initial shared-card registration failed:", err);
            ui.notifications.error("Could not register the initial spell card for sharing. Check F12 console.");
        });
    });

    Hooks.on("ugmuls55eAutomation.targetsConfirmed", message => {
        const pending = pendingCastAllowances.get(message.id);
        if (!pending) return;
        pendingCastAllowances.delete(message.id);
        enqueueRegionEvent(async () => {
            for (const trigger of pending.registrations) {
                if (!trigger.oncePerTurn) continue;
                for (const descriptor of message.system.targets ?? []) {
                    const token = descriptor.token ? await fromUuid(descriptor.token) : null;
                    if (!token?.id) continue;
                    const key = getOncePerTurnKey(trigger, token, pending.event);
                    if (key) oncePerTurnHistory.add(key);
                }
            }
        }).catch(err => console.error("Ugmuls 5.5e Automation | Confirmed target registration failed:", err));
    });

    Hooks.on("ugmuls55eAutomation.targetsConfirmed", (message,activity,regions=[]) => {
        const spell=activity?.item;
        const config=spell&&getRegionSpellTable()[spell.name];
        if(!regions.length||message.author?.id!==game.user.id||!usesInitialRegionSaves(activity,config))return;
        const triggers=(config.triggers??[]).filter(trigger=>trigger.enabled!==false&&trigger.events?.includes("tokenEnter")&&!trigger.movementDamage);
        const combat=game.combat;
        const event={name:"tokenEnter",data:{initialCast:message,combat,round:combat?.round,turn:combat?.turn}};
        enqueueRegionEvent(async()=>{
            for(const descriptor of message.system.targets??[]){
                const token=await fromUuid(descriptor.token);
                const region=token&&regions.find(region=>region.flags?.dnd5e?.item===spell.uuid&&token.testInsideRegion(region));
                if(!region)continue;
                for(const trigger of triggers){
                    if(resolveRegionTriggerActivity(trigger,spell,region)?.type!=="save")continue;
                    await executeRegionEvent({event:{...event,data:{...event.data,token}},region,triggerId:trigger.id});
                }
            }
        }).catch(err=>{
            console.error("Ugmuls 5.5e Automation | Initial Region saves failed:",err);
            ui.notifications.error("Could not start saves for the area cast. Check F12 console.");
        });
    });

    console.log("Ugmuls 5.5e Automation | Installing Region hook");


    // ========================================================
    // COMBAT CLEANUP
    // ========================================================

    Hooks.on(
        "deleteCombat",

        () => {

            oncePerTurnHistory.clear();
            sharedCardHistory.clear();
            pendingCastAllowances.clear();


            console.log(
                "Ugmuls 5.5e Automation | Once Per Turn history cleared."
            );
        }
    );

    // Damage may be rolled after later targets have entered, or a damage
    // dialog may still be open when they enter. Capture the current card list
    // when that damage message is created, without rerolling anything.
    Hooks.on("preCreateChatMessage", message => {
        if (message.type !== "damage") return;
        const origin = message.system?.origin;
        if (!origin?.getFlag?.(MODULE_ID, "sharedCardPerTurn")) return;
        let targets = Array.from(message.system.targets ?? []);
        for (const descriptor of origin.system.targets ?? []) {
            targets = mergeTargets(targets, descriptor);
        }
        message.updateSource({ "system.targets": targets });
    });


    // ========================================================
    // SPELL TEMPLATE / REGION CREATED
    // ========================================================

    const attachSpellRegions = async (
            activity,
            regions
        ) => {

            const item =
                activity?.item;


            if (!item) {
                return;
            }


            // ------------------------------------------------
            // CONFIG
            // ------------------------------------------------

            const spellTable =
                getRegionSpellTable() ?? {};


            const config =
                spellTable[
                    item.name
                ];


            if (!config) {
                return;
            }


            if (
                config.enabled ===
                false
            ) {
                return;
            }


            const triggers =
                Array.isArray(
                    config.triggers
                )
                    ? config.triggers
                    : [];


            const configuredRegionEffects = Array.isArray(config.regionEffects) ? config.regionEffects : [];


            if (
                !triggers.length &&
                !configuredRegionEffects.length
            ) {

                console.warn(
                    `Ugmuls 5.5e Automation | "${item.name}" has no triggers or Region Effects.`
                );

                return;
            }


            // ------------------------------------------------
            // VALIDATE REGIONS
            // ------------------------------------------------

            if (
                !Array.isArray(
                    regions
                ) ||
                !regions.length
            ) {

                console.warn(
                    `Ugmuls 5.5e Automation | "${item.name}" created no Regions.`
                );

                return;
            }


            // =================================================
            // PROCESS EACH REGION
            // =================================================

            for (
                const region
                of regions
            ) {

                if (!region) {
                    continue;
                }
                const caster=await resolveRegionCaster(region,item);
                const effectDispositions=regionEffectDispositions(config,caster);
                const regionEffects = await globalThis.Ugmuls55eAutomationSanctuary?.regionEffects?.(config,item,configuredRegionEffects,region) ?? configuredRegionEffects;


                // =================================================
                // ACTIVITY TRIGGER BEHAVIORS
                // =================================================

                const behaviorData =
                    [];


                const behaviorMeta =
                    [];


                for (
                    const trigger
                    of triggers
                ) {

                    if (
                        !trigger?.id
                    ) {

                        console.warn(
                            `Ugmuls 5.5e Automation | "${item.name}" contains a trigger with no ID.`,
                            trigger
                        );

                        continue;
                    }


                    if (
                        !trigger?.name
                    ) {

                        console.warn(
                            `Ugmuls 5.5e Automation | "${item.name}" contains an unnamed trigger.`
                        );

                        continue;
                    }


                    const configuredEvents = trigger.movementDamage ? [...MOVEMENT_EVENTS] :
                        Array.isArray(
                            trigger.events
                        )
                            ? [
                                ...trigger.events
                            ]
                            : [];


                    if (
                        !configuredEvents.length
                    ) {
                        continue;
                    }


                    const behaviorName =
                        `${item.name} - ${trigger.name}`;


                    // ----------------------------------------
                    // DUPLICATE CHECK
                    // ----------------------------------------

                    const alreadyAttached =
                        Array.from(
                            region.behaviors ??
                            []
                        )
                            .some(
                                existing =>
                                    existing.type ===
                                        "executeScript" &&

                                    existing.name ===
                                        behaviorName
                            );


                    if (
                        alreadyAttached
                    ) {
                        continue;
                    }


                    // ----------------------------------------
                    // tokenEnter WORKAROUND
                    // ----------------------------------------

                    const usesTokenEnter =
                        configuredEvents.includes(
                            "tokenEnter"
                        );


                    const initialEvents =
                        configuredEvents.filter(
                            eventName =>
                                eventName !==
                                "tokenEnter"
                        );


                    // ----------------------------------------
                    // EXECUTE SCRIPT
                    // ----------------------------------------

                    const source = `
await globalThis.Ugmuls55eAutomation.handleRegionEvent({
    event,
    region,
    scene,
    behavior,
    triggerId: ${JSON.stringify(trigger.id)}
});
`;


                    behaviorData.push(
                        {
                            name:
                                behaviorName,

                            type:
                                "executeScript",

                            system: {
                                events:
                                    initialEvents,

                                source
                            }
                        }
                    );


                    behaviorMeta.push(
                        {
                            behaviorName,

                            configuredEvents,

                            usesTokenEnter
                        }
                    );
                }


                // =================================================
                // CREATE ACTIVITY BEHAVIORS
                // =================================================

                if (
                    behaviorData.length
                ) {

                    let createdBehaviors =
                        [];


                    try {

                        createdBehaviors =
                            await region.createEmbeddedDocuments(
                                "RegionBehavior",
                                behaviorData
                            );

                    }

                    catch (err) {

                        console.error(
                            `Ugmuls 5.5e Automation | Failed creating activity behaviors for "${item.name}":`,
                            err
                        );


                        ui.notifications.error(
                            `${item.name}: failed to attach Region activity automation.`
                        );
                    }


                    // ----------------------------------------
                    // ADD tokenEnter AFTER CREATION
                    // ----------------------------------------

                    if (
                        createdBehaviors?.length
                    ) {

                        const updates =
                            [];


                        for (
                            let i = 0;
                            i < createdBehaviors.length;
                            i++
                        ) {

                            const created =
                                createdBehaviors[i];


                            const meta =
                                behaviorMeta[i];


                            if (
                                !created ||
                                !meta
                            ) {
                                continue;
                            }


                            if (
                                meta.usesTokenEnter
                            ) {

                                updates.push(
                                    {
                                        _id:
                                            created.id,

                                        "system.events":
                                            meta.configuredEvents
                                    }
                                );
                            }
                        }


                        if (
                            updates.length
                        ) {

                            try {

                                await region.updateEmbeddedDocuments(
                                    "RegionBehavior",
                                    updates
                                );

                            }

                            catch (err) {

                                console.error(
                                    `Ugmuls 5.5e Automation | Failed applying tokenEnter updates for "${item.name}":`,
                                    err
                                );
                            }
                        }
                    }
                }


                // =================================================
                // REGION ACTIVE EFFECTS
                // =================================================

                for (
                    const regionEffect
                    of regionEffects
                ) {

                    if (
                        !regionEffect?.id ||
                        (!regionEffect?.effectUuid && !regionEffect?.effectName)
                    ) {
                        continue;
                    }


                    // ----------------------------------------
                    // VERIFY EFFECT
                    // ----------------------------------------

                    let effect =
                        null;


                    try {

                        effect =
                            await resolveRegionEffect(regionEffect, item, fromUuid);
                        if (!effect && effectDispositions !== null) {
                            effect = await ensureGuardianSlowSource(regionEffect, item);
                        }

                    }

                    catch (err) {

                        console.warn(
                            `Ugmuls 5.5e Automation | Failed resolving Region Effect "${regionEffect.name}".`,
                            err
                        );
                    }


                    if (
                        !effect
                    ) {

                        ui.notifications.warn(
                            `${item.name}: Region Effect "${regionEffect.name}" could not be found.`
                        );

                        continue;
                    }


                    const behaviorName =
                        `${item.name} - Effect - ${regionEffect.name}`;


                    // ----------------------------------------
                    // DUPLICATE CHECK
                    // ----------------------------------------

                    const alreadyAttached =
                        Array.from(
                            region.behaviors ??
                            []
                        )
                            .find(
                                existing =>
                                    existing.type ===
                                        "dnd5e.applyActiveEffect" &&

                                    existing.name ===
                                        behaviorName
                            );


                    if (
                        alreadyAttached
                    ) {
                        if(!alreadyAttached.getFlag(MODULE_ID,"managedRegionEffect"))await alreadyAttached.setFlag(MODULE_ID,"managedRegionEffect",true);
                        if(effectDispositions!==null) {
                            const previous=[...(alreadyAttached.system.dispositions??[])].sort();
                            const changes={};
                            if(JSON.stringify(previous)!==JSON.stringify([...effectDispositions].sort()))
                                changes["system.dispositions"]=effectDispositions;
                            const replaceSource=regionEffect.replaceSource||
                                (regionEffect.effectName&&!regionEffect.effectUuid&&effect.compendium)||
                                effect.getFlag?.(MODULE_ID,"guardianSlowSource");
                            if(replaceSource&&!Array.from(alreadyAttached.system.effects??[]).includes(effect.uuid))
                                changes["system.effects"]=[effect.uuid];
                            if(Object.keys(changes).length)await alreadyAttached.update(changes);
                        } else await alreadyAttached.update({disabled:true});
                        continue;
                    }
                    if(effectDispositions===null) {
                        console.warn("Ugmuls 5.5e Automation | Region effect targeting needs a unique caster token.",region.uuid);
                        continue;
                    }


                    // ----------------------------------------
                    // NATIVE DND5E REGION EFFECT
                    // ----------------------------------------

                    try {

                        await region.createEmbeddedDocuments(
                            "RegionBehavior",
                            [
                                {
                                    name:
                                        behaviorName,

                                    type:
                                        "dnd5e.applyActiveEffect",

                                    flags: { [MODULE_ID]: { managedRegionEffect: true } },

                                    system: {
                                        effects: [
                                            effect.uuid
                                        ],

                                        dispositions:
                                            effectDispositions,

                                        sizes:
                                            [],

                                        types:
                                            []
                                    }
                                }
                            ]
                        );


                        console.log(
                            `Ugmuls 5.5e Automation | Attached Region Effect "${regionEffect.name}" to "${item.name}".`
                        );

                    }

                    catch (err) {

                        console.error(
                            `Ugmuls 5.5e Automation | Failed attaching Region Effect "${regionEffect.name}" to "${item.name}":`,
                            err
                        );


                        ui.notifications.error(
                            `${item.name}: failed to attach Region Effect "${regionEffect.name}".`
                        );
                    }
                }
            }
        };



    // Core document creation hooks reach GM clients for player-created Regions.
    Hooks.on("canvasReady",async()=>{
        if(!game.user.isGM||(game.users.activeGM&&game.users.activeGM.id!==game.user.id))return;
        for(const region of canvas.scene?.regions??[]) {
            const uuid=region.flags?.dnd5e?.item;if(!uuid)continue;
            try {const item=await fromUuid(uuid);if(item)await attachSpellRegions({item},[region]);}
            catch(err){console.error("Ugmuls 5.5e Automation | Region targeting refresh failed:",err);}
        }
    });
    // D&D5e's local post-template hook ran on the caster and cannot write
    // GM-only RegionBehavior documents when that caster is a player.
    Hooks.on("createRegion", async (region, options, userId) => {
        const activeGM = game.users?.activeGM;
        if (!game.user.isGM || (activeGM && activeGM.id !== game.user.id)) return;
        const itemUUID = region.flags?.dnd5e?.item;
        if (!itemUUID) return;
        try {
            const item = await fromUuid(itemUUID);
            if (item) {
                const casterUserId = (region.flags?.[MODULE_ID]?.flamingSphereToken || region.flags?.[MODULE_ID]?.guardianToken || region.flags?.[MODULE_ID]?.conjuredAnimalsToken) ? region.flags[MODULE_ID].casterUserId : userId;
                const update = { [`flags.${MODULE_ID}.casterUserId`]: casterUserId ?? userId ?? game.user.id };
                const config = getRegionSpellTable()?.[item.name];
                if (config?.hideRegionFromPlayers === true) update.visibility = CONST.REGION_VISIBILITY.GAMEMASTER;
                await region.update(update);
                await attachSpellRegions({ item }, [region]);
            }
        } catch (err) {
            console.error("Ugmuls 5.5e Automation | GM Region setup failed:", err);
            ui.notifications.error("Could not configure spell Region automation. Check F12 console.");
        }
    });
    console.log(
        `Ugmuls 5.5e Automation | Ready (installed version: ${game.modules?.get(MODULE_ID)?.version ?? "unknown"})`
    );
});

