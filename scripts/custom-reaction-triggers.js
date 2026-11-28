import { describeTarget, isRollAdjustmentLocked } from "./shared-activity-card.js";
import { reactionUsed, withCustomReactionUse } from "./reaction-tracker.js";
import { updateSaveMode, canAdjustSave } from "./save-roll-controls.js";
import { deflectMode } from "./steel-deflect.js";
import { refreshShieldAttack } from "./shield-reaction.js";
import { nativeReactionResourcesAvailable } from "./reaction-spell-resources.js";
import { failureState } from "./bardic-inspiration.js";
import { attackTimingFooter, placeSaveTimingControls } from "./reaction-timing.js";
import { presentReactionButtons } from "./reaction-button-presentation.js";

const ID = "ugmuls-5-5e-automation";
const SETTING = "customReactionTriggers";
const flag = (document, key) => document?.getFlag?.(ID, key) ?? document?.flags?.[ID]?.[key];
const values = collection => Array.from(collection?.values?.() ?? collection ?? []);
const authority = () => game.user.isGM && game.users.activeGM?.id === game.user.id;
const resolve = uuid => uuid && fromUuidSync(uuid, { strict: false });
const protectedCard = card => card.isContentVisible === false || card.blind || card.whisper?.length;
const canSee = (card, user) => user?.active && card.isContentVisible !== false &&
    (user.isGM || !protectedCard(card) || !card.blind && (card.author?.id === user.id || card.whisper?.some(w => (w.id ?? w) === user.id)));
const busyCards = new Set(), busyActors = new Set();
const disallowed = ["incapacitated", "dead", "unconscious", "stunned", "paralyzed", "petrified"];

export const customReactions = () => game.settings.get(ID, SETTING) ?? {};

function itemReferences(item) {
    return [item.uuid, item._stats?.compendiumSource, item._stats?.duplicateSource].filter(Boolean);
}

function configuredItem(items, source, capturedItem) {
    if (capturedItem) return items.find(item => item.uuid === capturedItem && itemReferences(item).includes(source));
    return items.find(item => item.uuid === source) ?? items.find(item => itemReferences(item).includes(source));
}

function shieldActivities(actor) {
    const entries = Object.values(customReactions()).filter(entry => entry.workflow === "shield");
    if (!entries.length) return null;
    const items = values(actor?.items), activities = new Map();
    // A copy may retain the native Shield identifier. Only the exact activity
    // assigned to a custom shortcut belongs to that shortcut.
    for (const entry of entries) {
        const item = configuredItem(items, entry.source);
        if (!item) continue;
        if (!activities.has(item.uuid)) activities.set(item.uuid, new Set());
        activities.get(item.uuid).add(entry.activity);
    }
    return (item, activity) => activities.get(item.uuid)?.has(activity.id) === true;
}

function defender(card, stage) {
    if (stage === "save") {
        const token = card.getAssociatedToken?.();
        return token?.document ?? token;
    }
    return card.system?.targets?.length === 1 ? resolve(card.system.targets[0].token) : null;
}

function sourceToken(card) {
    const origin = card.system?.origin;
    const root = typeof origin === "string" ? game.messages.get(origin.replace(/^ChatMessage\./, "")) : origin;
    const token = card.type === "save" ? root?.getAssociatedToken?.() : card.getAssociatedToken?.() ?? root?.getAssociatedToken?.();
    return token?.document ?? token;
}

function currentStage(card) {
    const feature = flag(card, "reactionTimingWindow")?.feature;
    if (feature === "wardingFlare") return "declare";
    if (feature === "attackDefense") return "outcome";
    if (feature === "failedSave") return "save";
    if (card.type === "damage") return "damage";
    return null;
}

function candidate(card, entry, stage, user, snapshot = null) {
    if (!canSee(card, user) || !entry || entry.stage !== stage || entry.enabled === false) return null;
    const token = defender(card, stage), actor = token?.actor;
    if (!actor || snapshot && (snapshot.actor !== actor.uuid || snapshot.token !== token.uuid) ||
        !user.isGM && !actor.testUserPermission?.(user, "OWNER")) return null;
    if (disallowed.some(status => actor.statuses?.has(status)) || entry.reaction && reactionUsed(actor)) return null;
    const item = configuredItem(values(actor.items), entry.source, snapshot?.item);
    const activity = item?.system?.activities?.get(entry.activity);
    if (!activity || snapshot && snapshot.item !== item.uuid || activity.isHidden === true ||
        activity.target?.template?.type) return null;
    if (stage === "outcome") {
        const result = card.system.evaluatedTargets?.find(t => t.token === token.uuid);
        if (result?.isMiss !== (entry.condition === "miss")) return null;
    }
    if (stage === "save" && failureState(card, 0) !== "failed") return null;
    if (entry.workflow === "shield" && (card.rolls[0]?.isCritical || activity.type !== "utility" || activity.target?.affects?.type !== "self")) return null;
    if (entry.workflow === "flare" && (activity.type !== "utility" || !canAdjustSave(card, game.users.activeGM, 0))) return null;
    if (!nativeReactionResourcesAvailable(activity, actor)) return null;
    return { feature: entry.id, actor: actor.uuid, token: token.uuid, item: item.uuid, entry, activity, actorDocument: actor, defender: token };
}

export function customChoices(card, stage, user = game.users.activeGM, { capture = false } = {}) {
    const configured = customReactions();
    if (!Object.keys(configured).length || !card || !user || isRollAdjustmentLocked(card) || flag(card,"customReactionUse") ||
        flag(card, "reactionTimingWindow")?.status === "revealed" && stage !== "damage") return [];
    const source = sourceToken(card);
    if (!source?.actor || source.actor.uuid === defender(card, stage)?.actor?.uuid) return [];
    const state = flag(card, "reactionTimingWindow");
    if (!capture && stage !== "damage" && (state?.status !== "pending" || currentStage(card) !== stage)) return [];
    if (stage === "damage" && (card.type !== "damage" || !card.rolls?.length || flag(card,"pendingDamage") ||
        ["pending", "revealing"].includes(state?.status))) return [];
    const records = capture || stage === "damage"
        ? Object.keys(configured).map(feature => ({ feature }))
        : state?.customChoices ?? [];
    const used = flag(card, "customReactionUsed") ?? [];
    return records.flatMap(record => {
        if (used.includes(record.feature) || !Object.hasOwn(configured, record.feature)) return [];
        const choice = candidate(card, configured[record.feature], stage, user, record.actor ? record : null);
        if (!choice || state?.declinedActors?.includes(choice.actor) ||
            stage === "damage" && flag(card, "damageReactionDeclined")?.includes(choice.actor)) return [];
        return [choice];
    });
}

export function captureCustomChoices(card, stage) {
    return customChoices(card, stage, game.users.activeGM, { capture: true }).map(({ feature, actor, token, item }) =>
        ({ feature, actor, token, item }));
}

function completedAction(result) {
    return result?.message && !flag(result.message, "counterspellStopped") && !flag(result.message, "targetsConfirmationCanceled");
}

async function applyDefense(choice, message) {
    const effects = await message.getAssociatedActivity?.({ scaled: true })?.getApplicableEffects?.() ?? [];
    if (effects.length !== 1) throw Error("Shield-style reactions require one applicable self effect.");
    if (!flag(message, "buffAutoApplied") && !flag(message, "outcomeEffectsApplied")) {
        const tray = document.createElement("effect-application");
        tray.chatMessage = message;
        const applied = await globalThis.Ugmuls55eAutomationEffectUndo.apply(message, message, effects[0], choice.actorDocument, tray);
        if (!applied?.uuid) throw Error("The configured self effect was not applied.");
        await message.setFlag(ID, "buffAutoApplied", true);
    }
}

export async function useCustomReaction(card, feature, windowId, user) {
    if (!authority() || !card || game.messages.get(card.id) !== card || busyCards.has(card.id)) return;
    const stage = currentStage(card), state = flag(card, "reactionTimingWindow");
    if (!stage || stage === "damage" && (flag(card,"pendingDamage") || !globalThis.Ugmuls55eAutomationReactive?.enabled()) ||
        stage !== "damage" && state?.id !== windowId) return;
    const pick = () => customChoices(card, stage, user).find(choice => choice.feature === feature);
    let choice = pick();
    if (!choice || busyActors.has(choice.actor) || flag(card,"saveTimingAdjusting") ||
        globalThis.Ugmuls55eAutomationReactionTiming?.busy?.(card)) return;
    busyCards.add(card.id);
    const actorId = choice.actor;
    busyActors.add(actorId);
    let committed = false;
    try {
        await globalThis.Ugmuls55eAutomationNpcDamage?.waitForWorkflowAnimations?.(card);
        choice = pick();
        if (!choice) return;
        const { activity, entry } = choice;
        if (entry.workflow === "shield" && (await activity.getApplicableEffects?.() ?? []).length !== 1)
            throw Error("Shield-style reactions require one applicable self effect.");
        const request = foundry.utils.randomID();
        const affects = activity.target?.affects?.type;
        const target = ["self", "ally", "willing"].includes(affects) ? choice.defender : sourceToken(card);
        await withCustomReactionUse(activity, request, entry.reaction, async commit => {
            const result = await activity.use({ ...(entry.workflow === "native" ? {} : { subsequentActions: false }) }, {}, {
                data: { system: { targets: target?.actor ? [describeTarget(target)] : [] },
                    ...(card.whisper?.length ? { whisper: card.whisper.map(user => user.id ?? user), blind: !!card.blind } : {}),
                    flags: { [ID]: { customReactionUse: request, ...(entry.workflow !== "native" ? { manualEffectDecision: true } : {}) } } }
            });
            if (!completedAction(result)) return null;
            const markCommitted = () => { commit(result.message.id); committed = true; };
            try {
                if (entry.workflow !== "native" && isRollAdjustmentLocked(card))
                    throw Error("The original roll can no longer be adjusted.");
                if (entry.workflow === "shield") {
                    await applyDefense(choice, result.message);
                    markCommitted();
                    await refreshShieldAttack(card);
                } else if (entry.workflow === "flare") {
                    const mode = deflectMode(card.rolls[0]);
                    await updateSaveMode(card, mode, 0, game.user, {
                        validate: () => flag(card, "reactionTimingWindow")?.id === windowId && !isRollAdjustmentLocked(card)
                    });
                    if ((card.rolls[0]?.options?.advantageMode ?? 0) !== mode) throw Error("The attack changed before the adjustment could be applied.");
                    markCommitted();
                } else markCommitted();
            } catch (error) {
                if (!committed && result.message.system?.deltas) await activity.refund(result.message.system.deltas);
                throw error;
            } finally {
                if (committed) await card.setFlag(ID, "customReactionUsed", [...(flag(card,"customReactionUsed") ?? []), feature]);
            }
        });
    } finally {
        busyCards.delete(card.id);
        busyActors.delete(actorId);
        globalThis.Ugmuls55eAutomationChatRefresh?.card(card);
        if (committed) {
            if (stage === "damage") await globalThis.Ugmuls55eAutomationReactive?.completed(card);
            else await globalThis.Ugmuls55eAutomationReactionTiming?.complete(card, choice.entry.workflow === "shield" ? "shield" : undefined);
        }
    }
}

function report(error) { ui.notifications.warn(error.message); }

function reactionDescription(activity) {
    const item = activity.item, description = item.system?.description;
    const html = item.system?.identified === false ? description?.unidentified :
        activity.description?.value || description?.chat || description?.value || activity.description?.chatFlavor;
    if (!html) return "";
    const parsed = new DOMParser().parseFromString(
        html.replace(/<\/(?:p|div|li|h[1-6])\s*>|<br\s*\/?>/gi, "$& "), "text/html");
    parsed.body.querySelectorAll(".secret, script, style").forEach(element => element.remove());
    return parsed.body.textContent.trim().replace(/\s+/g, " ");
}

function renderChoices(card, node) {
    const stage = currentStage(card);
    if (!stage || stage === "damage" && !globalThis.Ugmuls55eAutomationReactive?.enabled()) return;
    const choices = customChoices(card, stage, game.user);
    if (!choices.length) return;
    const row = document.createElement("div");
    row.className = "rsa-attack-actions rsa-custom-reactions";
    for (const { feature, entry, activity } of choices) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = entry.name;
        button.dataset.rsaReactionIcon = activity.item.img || "icons/svg/d20.svg";
        button.dataset.rsaReactionDescription = reactionDescription(activity);
        button.disabled = busyCards.has(card.id);
        button.addEventListener("click", async event => {
            event.preventDefault();
            event.stopPropagation();
            button.disabled = true;
            const window = flag(card,"reactionTimingWindow")?.id;
            try {
                if (authority()) await useCustomReaction(card, feature, window, game.user);
                else game.socket.emit("module." + ID, { action: "useCustomReaction", card: card.id, feature, window, user: game.user.id, gm: game.users.activeGM?.id });
            } catch (error) { report(error); }
            finally { button.disabled = false; }
        });
        row.append(button);
    }
    const host = node.closest?.("[data-rsa-attack-id],[data-rsa-save-source-id]") ??
        (node.querySelector?.(":scope > .rsa-unified-controls") ? node : node.querySelector?.(".message-content") ?? node);
    if (card.type === "save" && host.dataset?.rsaSaveSourceId) placeSaveTimingControls(host, node, row);
    else attackTimingFooter(host, node).append(row);
    const decision = row.parentElement.querySelector(":scope > .rsa-timing-controls, :scope > .rsa-damage-decline");
    if (decision) row.parentElement.insertBefore(row, decision);
    presentReactionButtons(row);
}

Hooks.once("init", () => {
    game.settings.register(ID, SETTING, { scope: "world", config: false, type: Object, default: {} });
    globalThis.Ugmuls55eAutomationCustomReactions = { capture: captureCustomChoices, choices: customChoices, shieldActivities,
        busy: card => busyCards.has(card?.id), anyBusy: () => busyCards.size > 0 };
});
Hooks.once("ready", () => {
    Hooks.on("dnd5e.renderChatMessage", (card, html) => {
        const root = html?.[0] ?? html;
        if (!root?.querySelectorAll || !game.users.activeGM) return;
        root.querySelectorAll(".rsa-custom-reactions").forEach(row => row.remove());
        renderChoices(card, root);
        for (const node of root.querySelectorAll(".card-summary[data-message-id]")) {
            const child = game.messages.get(node.dataset.messageId);
            if (child && !node.hidden) renderChoices(child, node);
        }
    });
    game.socket.on("module." + ID, packet => {
        if (packet?.action !== "useCustomReaction" || !authority() || packet.gm !== game.user.id) return;
        useCustomReaction(game.messages.get(packet.card), packet.feature, packet.window, game.users.get(packet.user)).catch(report);
    });
});
