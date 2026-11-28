import { FEATURE_TIMINGS } from "./reaction-timing.js";
import { customReactions } from "./custom-reaction-triggers.js";

const ID = "ugmuls-5-5e-automation";
const SETTING = "reactionTriggerOverrides";
const windows = {
    spell: "Spell Declared",
    declare: "Attack Declared",
    outcome: "Attack Outcome",
    mandatory: "Before Optional Defenses",
    save: "Save Result",
    damage: "Damage Rolled, Before Apply"
};
const windowFeatures = {
    spell: ["counterspell"],
    declare: ["wardingFlare", "steelDeflect", "lucky", "balance"],
    outcome: ["mirrorImage", "shield", "defensiveDuelist", "deflect", "illusorySelf",
        "instinctiveCharm", "uncanny", "valor", "protectiveField", "projectedWard", "beguilingDefenses",
        "sentinel", "precision", "seeking", "guidedStrike", "bardic", "cutting", "bendLuck", "omen",
        "elementalRebuke", "homing", "peerless"],
    mandatory: ["unbreakableMajesty"],
    save: ["flash", "focus", "indomitable", "disciplined", "sharedResilience", "countercharm", "mageSlayer",
        "ownLuck", "bardic", "bendLuck", "omen", "balance", "tenaciousSpell"],
    damage: ["parry", "deflect", "uncanny", "protectiveField", "projectedWard", "sentinel", "songDefense",
        "bastion", "chainInvestment", "superiorHunterDefense", "beguilingDefenses", "cutting",
        "burningLife", "piercer", "empoweredSpell", "elementalRebuke"]
};
const options = [
    ...FEATURE_TIMINGS.filter(entry => entry.status === "connected"),
    { key: "burningLife", feature: "Burning Life Force" },
    { key: "elementalRebuke", feature: "Elemental Rebuke" },
    { key: "empoweredSpell", feature: "Empowered Spell" },
    { key: "homing", feature: "Homing Strikes" },
    { key: "peerless", feature: "Peerless Skill" },
    { key: "tenaciousSpell", feature: "Tenacious Spell" },
    { key: "piercer", feature: "Piercer" }
].map(entry => ({ ...entry, windows: Object.keys(windows).filter(window => windowFeatures[window].includes(entry.key)) }))
    .filter(entry => entry.windows.length)
    .sort((a, b) => a.feature.localeCompare(b.feature));
const aliases = {
    cosmicOmen: "omen", restoreBalance: "balance", flashOfGenius: "flash", fanaticalFocus: "focus",
    disciplinedSurvivor: "disciplined", deflectAttack: "steelDeflect", sentinelDeath: "sentinel",
    chainResistance: "chainInvestment"
};
const keys = new Map(options.flatMap(entry => [[entry.key, entry.key], [entry.feature, entry.key]]));
for (const [label, key] of Object.entries({
    ...aliases, "Combat Inspiration AC": "valor", "Deflect Attack": "steelDeflect",
    "Deflect Attacks": "deflect", "Sentinel at Deaths Door": "sentinel"
})) keys.set(label, key);

export function allowsReactionPause(feature, window) {
    const key = keys.get(feature);
    if (!key) return true;
    const entry = game.settings.get(ID, SETTING)?.[key];
    return entry?.enabled !== false && entry?.windows?.[window] !== false;
}

const escape = value => foundry.utils.escapeHTML(value);
const overrides = () => game.settings.get(ID, SETTING) ?? {};
let writes = Promise.resolve();

function updateOverrides(featureKeys, change) {
    const task = writes.then(async () => {
        if (!game.user.isGM) throw Error("Only the GM can configure reaction triggers.");
        const entries = { ...overrides() };
        let changed = false;
        for (const key of featureKeys) {
            const previous = entries[key];
            const next = change(previous ?? {});
            const normalized = next && (next.enabled === false || Object.keys(next.windows ?? {}).length)
                ? { enabled: next.enabled !== false, windows: next.windows ?? {} } : undefined;
            if (JSON.stringify(previous) === JSON.stringify(normalized)) continue;
            if (normalized) entries[key] = normalized;
            else delete entries[key];
            changed = true;
        }
        if (changed) await game.settings.set(ID, SETTING, entries);
    });
    writes = task.catch(() => {});
    return task;
}

const supported = ["declare", "outcome", "save", "damage"];
const presets = [{ key: "native", feature: "Native Activity Shortcut", windows: supported }, ...options];
const customSetting = "customReactionTriggers";

function writeCustom(featureKeys, change) {
    const task = writes.then(async () => {
        if (!game.user.isGM) throw Error("Only the GM can configure reaction triggers.");
        const entries = { ...customReactions() };
        if (!featureKeys.length) return;
        for (const key of featureKeys) {
            const entry = change(entries[key]);
            if (entry) entries[key] = entry;
            else delete entries[key];
        }
        await game.settings.set(ID, customSetting, entries);
    });
    writes = task.catch(() => {});
    return task;
}

class ReactionTriggerEditor extends foundry.applications.api.ApplicationV2 {
    static DEFAULT_OPTIONS = { position: { width: 520, height: 650 }, window: { title: "Create Reaction Trigger", resizable: true } };
    constructor(entry, onSave) {
        super({ id: "rsa-reaction-edit-" + (entry?.id ?? "new"), window: { title: entry?.name ?? "Create Reaction Trigger" } });
        this.entry = entry;
        this.onSave = onSave;
        this.preset = entry?.preset ?? "native";
        this.stage = entry?.stage ?? "outcome";
        this.activity = entry?.activity;
        this.reaction = entry?.reaction ?? true;
    }

    async loadSource(uuid, { keepActivity = false } = {}) {
        const source = await fromUuid(uuid?.trim());
        const activity = source?.documentName === "ChatMessage" ? source.getAssociatedActivity?.({ scaled: false }) :
            source?.item && source.type ? source : null;
        const item = activity?.item ?? source?.getAssociatedItem?.({ scaled: false }) ?? source;
        if (item?.documentName !== "Item" || !item.system?.activities?.size) throw Error("Drop an item or a chat card with an associated activity.");
        this.item = item;
        if (!keepActivity) this.activity = activity?.id ?? (item.system.activities.size === 1 ? item.system.activities.values().next().value.id : "");
        await this.render({ force: true });
    }

    async _renderHTML() {
        const stages = presets.find(entry => entry.key === this.preset)?.windows?.filter(stage => supported.includes(stage)) ?? [];
        const workflow = this.preset === "shield" ? "Recheck the attack after applying the item’s self effect." :
            this.preset === "wardingFlare" ? "Apply disadvantage through the existing attack roll-mode handler." : "Use the linked native activity at the selected checkpoint.";
        return `<div class="rsa-effects-toolbar rsa-reaction-trigger-editor">
            <div data-drop style="border:1px dashed;padding:12px">Drop an item or chat card</div>
            <label>Source UUID<input type="text" data-uuid value="${escape(this.item?.uuid ?? this.entry?.source ?? "")}"></label>
            <button type="button" data-load>Load Source</button>
            <label>Activity<select data-activity><option value="">Choose an activity</option>${Array.from(this.item?.system?.activities ?? [], activity =>
                `<option value="${escape(activity.id)}" ${this.activity === activity.id ? "selected" : ""}>${escape(activity.name)}</option>`).join("")}</select></label>
            <label>Search Copy From<input type="search" data-preset-search value="${escape(this.search ?? "")}" placeholder="Search by feature or checkpoint…"></label>
            <fieldset data-presets style="max-height:150px;overflow:auto"><legend>Copy From</legend>${presets.map(entry => {
                const available = entry.windows.some(stage => supported.includes(stage));
                return `<label data-preset-label="${escape([entry.feature,...entry.windows.map(stage => windows[stage])].join(" ").toLocaleLowerCase())}">
                    <input type="radio" name="preset" value="${entry.key}" ${entry.key === this.preset ? "checked" : ""} ${available ? "" : "disabled"}>
                    ${escape(entry.feature)}${!available ? " (workflow unavailable)" :
                        ["native", "shield", "wardingFlare"].includes(entry.key) ? "" : " (timing only)"}</label>`;
            }).join("")}</fieldset>
            <p>${workflow}</p>
            <label>Checkpoint<select data-stage>${stages.map(stage => `<option value="${stage}" ${this.stage === stage ? "selected" : ""}>${windows[stage]}</option>`).join("")}</select></label>
            <label><input type="checkbox" data-reaction ${this.reaction ? "checked" : ""}> Uses Reaction</label>
            <p><a href="https://github.com/Ugmul-dnd/ugmuls-5-5e-automation/issues" target="_blank" rel="noopener noreferrer">Request a reaction workflow on GitHub</a></p>
            <div class="rsa-effects-actions"><button type="button" data-save>Save</button><button type="button" data-cancel>Cancel</button>${this.entry ? '<button type="button" data-remove>Remove</button>' : ""}</div>
        </div>`;
    }

    _replaceHTML(html, content) {
        content.style.overflowY = "auto";
        content.innerHTML = html;
    }

    _onRender(context, renderOptions) {
        super._onRender(context, renderOptions);
        const root = this.element;
        const listen = (selector, event, fn) => root.querySelector(selector)?.addEventListener(event, fn);
        const run = action => async event => {
            if (this.busy) return;
            this.busy = true;
            try { await action(event); }
            catch (error) { ui.notifications.error(error.message); }
            finally { this.busy = false; }
        };
        const filter = () => {
            const terms = (this.search ?? "").trim().toLocaleLowerCase().split(/\s+/);
            for (const row of root.querySelectorAll("[data-preset-label]"))
                row.hidden = !terms.every(term => row.dataset.presetLabel.includes(term));
        };
        listen("[data-preset-search]", "input", event => { this.search = event.currentTarget.value; filter(); });
        filter();
        listen("[data-activity]", "change", event => { this.activity = event.currentTarget.value; });
        listen("[data-stage]", "change", event => { this.stage = event.currentTarget.value; });
        listen("[data-reaction]", "change", event => { this.reaction = event.currentTarget.checked; });
        for (const radio of root.querySelectorAll('input[name="preset"]')) radio.addEventListener("change", () => {
            this.preset = radio.value;
            const stages = presets.find(entry => entry.key === this.preset).windows.filter(stage => supported.includes(stage));
            if (!stages.includes(this.stage)) this.stage = stages[0];
            this.render({ force: true });
        });
        listen("[data-drop]", "dragover", event => event.preventDefault());
        listen("[data-drop]", "drop", run(async event => {
            event.preventDefault();
            event.stopPropagation();
            await this.loadSource(foundry.applications.ux.TextEditor.getDragEventData(event).uuid);
        }));
        listen("[data-load]", "click", run(() => this.loadSource(root.querySelector("[data-uuid]").value)));
        listen("[data-cancel]", "click", () => this.close());
        listen("[data-remove]", "click", run(async () => {
            await writeCustom([this.entry.id], () => null);
            await this.onSave();
            await this.close();
        }));
        listen("[data-save]", "click", run(async () => {
            const source = this.item ?? await fromUuid(this.entry?.source);
            const activity = source?.system?.activities?.get(this.activity);
            if (!activity || activity.target?.template?.type) throw Error("Choose a native activity without a template.");
            const stage = root.querySelector("[data-stage]").value;
            if (!supported.includes(stage) || !presets.find(entry => entry.key === this.preset)?.windows.includes(stage))
                throw Error("Choose a supported checkpoint.");
            const workflow = this.preset === "shield" ? "shield" : this.preset === "wardingFlare" ? "flare" : "native";
            if (workflow === "shield" && (activity.type !== "utility" || activity.target?.affects?.type !== "self" || (await activity.getApplicableEffects?.() ?? []).length !== 1))
                throw Error("Shield-style reactions require a self-targeted utility activity with one applicable effect.");
            if (workflow === "flare" && activity.type !== "utility")
                throw Error("Warding Flare-style reactions require a utility activity.");
            const condition = ["precision", "seeking", "guidedStrike", "homing", "peerless"].includes(this.preset) ? "miss" : "hit";
            const id = this.entry?.id ?? "custom-" + foundry.utils.randomID();
            await writeCustom([id], current => ({
                id, source: source.uuid, name: source.name, activity: activity.id, preset: this.preset,
                stage, condition, workflow, reaction: this.reaction, enabled: current?.enabled !== false
            }));
            await this.onSave();
            await this.close();
        }));
    }
}
class ReactionTriggerTable extends foundry.applications.api.ApplicationV2 {
    static DEFAULT_OPTIONS = {
        id: "rsa-reaction-trigger-table",
        window: { title: "Reaction Triggers", resizable: true },
        position: { width: 840, height: 680 }
    };

    selected = new Set();
    editors = new Map();
    search = "";
    filter = "all";
    scrollTop = 0;
    busy = false;

    async _renderHTML() {
        const saved = overrides();
        const entries = customReactions();
        const rows = [...options, ...Object.values(entries).map(entry => ({ key: entry.id, feature: entry.name, windows: [entry.stage] }))].map(({ key, feature, windows: checkpoints }) => {
            const custom = entries[key];
            const enabled = (custom ?? saved[key])?.enabled !== false;
            const labels = checkpoints.map(window => windows[window]);
            const active = enabled ? checkpoints.filter(window => saved[key]?.windows?.[window] !== false).map(window => windows[window]) : [];
            return `<div class="rsa-effect-row" data-trigger="${key}" data-enabled="${enabled}" data-search="${escape([feature, ...labels].join(" ").toLocaleLowerCase())}">
                <input type="checkbox" data-select aria-label="Select ${escape(feature)}" ${this.selected.has(key) ? "checked" : ""}>
                <div class="rsa-effect-name" title="${custom ? "Custom trigger" : saved[key] ? "Customized" : "Module default"}">
                    <strong>${escape(feature)}${enabled ? "" : " (Disabled)"}</strong>
                    <small>${escape(active.join(" · ") || (enabled ? "No pauses configured" : labels.join(" · ")))}</small>
                </div>
                <button type="button" data-toggle>${enabled ? "Disable" : "Enable"}</button>
                ${custom ? `<button type="button" data-edit aria-label="Edit ${escape(feature)}">Edit</button>` : ""}
            </div>`;
        }).join("");
        return `<div class="rsa-effects-library">
            <header class="rsa-effects-toolbar">
                <p>Enable built-in pauses or link a custom activity to an existing checkpoint.</p>
                <button type="button" data-create><i class="fa-solid fa-plus" aria-hidden="true"></i> Create New Trigger</button>
                <div class="rsa-effects-actions"><button type="button" data-select-all>Select all</button><button type="button" data-deselect-all>Deselect all</button><span data-selected-count>${this.selected.size} selected</span></div>
                <div class="rsa-effects-actions"><button type="button" data-bulk="enable">Enable Selected</button><button type="button" data-bulk="disable">Disable Selected</button></div>
                <label>Search Triggers<input type="search" data-filter placeholder="Search by feature or checkpoint…" value="${escape(this.search)}"></label>
                <div class="rsa-effects-actions">
                    <button type="button" data-status="disabled" aria-pressed="${this.filter === "disabled"}">Show Disabled</button>
                    <button type="button" data-status="enabled" aria-pressed="${this.filter === "enabled"}">Show Enabled</button>
                </div>
                <p data-empty role="status" hidden>No matching reaction triggers.</p>
            </header>
            <div class="rsa-effects-list">${rows}</div>
        </div>`;
    }

    _replaceHTML(html, content) {
        this.scrollTop = content.querySelector(".rsa-effects-list")?.scrollTop ?? this.scrollTop;
        content.style.display = "flex";
        content.style.flexDirection = "column";
        content.style.minHeight = "0";
        content.style.overflow = "hidden";
        content.innerHTML = html;
    }

    applySearch() {
        const terms = this.search.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
        let visible = 0;
        for (const row of this.element.querySelectorAll("[data-trigger]")) {
            const matches = terms.every(term => row.dataset.search.includes(term)) &&
                (this.filter === "all" || (row.dataset.enabled === "true") === (this.filter === "enabled"));
            row.hidden = !matches;
            row.style.display = matches ? "" : "none";
            if (matches) visible++;
        }
        this.element.querySelector("[data-empty]").hidden = visible > 0;
    }

    updateSelection() {
        for (const row of this.element.querySelectorAll("[data-trigger]"))
            row.querySelector("[data-select]").checked = this.selected.has(row.dataset.trigger);
        this.element.querySelector("[data-selected-count]").textContent = this.selected.size + " selected";
        for (const button of this.element.querySelectorAll("[data-bulk]")) button.disabled = this.busy || !this.selected.size;
    }

    async changeEntries(featureKeys, change) {
        if (this.busy) return;
        this.busy = true;
        this.updateSelection();
        try {
            const custom = customReactions();
            await updateOverrides(featureKeys.filter(key => !custom[key]), change);
            await writeCustom(featureKeys.filter(key => custom[key]), change);
            await this.render({ force: true });
        } catch (error) { ui.notifications.error(error.message); }
        finally {
            this.busy = false;
            if (this.rendered) this.updateSelection();
        }
    }

    async openEditor(key) {
        let editor = this.editors.get(key);
        if (!editor) {
            editor = new ReactionTriggerEditor(customReactions()[key], () => {
                this.editors.delete(key);
                if (!customReactions()[key]) this.selected.delete(key);
                if (this.rendered) return this.render({ force: true });
            });
            this.editors.set(key, editor);
        }
        if (!editor.rendered) {
            if (editor.entry) {
                try { await editor.loadSource(editor.entry.source, { keepActivity: true }); }
                catch { await editor.render({ force: true }); }
            } else await editor.render({ force: true });
        }
        editor.bringToFront?.();
    }

    _onRender(context, renderOptions) {
        super._onRender(context, renderOptions);
        const root = this.element;
        root.querySelector("[data-create]").addEventListener("click", () => this.openEditor("new"));
        root.querySelector("[data-filter]").addEventListener("input", event => {
            this.search = event.currentTarget.value;
            this.applySearch();
        });
        for (const button of root.querySelectorAll("[data-status]")) button.addEventListener("click", () => {
            this.filter = this.filter === button.dataset.status ? "all" : button.dataset.status;
            for (const control of root.querySelectorAll("[data-status]")) control.setAttribute("aria-pressed", String(this.filter === control.dataset.status));
            this.applySearch();
        });
        root.querySelector("[data-select-all]").addEventListener("click", () => {
            for (const row of root.querySelectorAll("[data-trigger]:not([hidden])")) this.selected.add(row.dataset.trigger);
            this.updateSelection();
        });
        root.querySelector("[data-deselect-all]").addEventListener("click", () => {
            this.selected.clear();
            this.updateSelection();
        });
        for (const button of root.querySelectorAll("[data-bulk]")) button.addEventListener("click", () =>
            this.changeEntries([...this.selected], entry => ({ ...entry, enabled: button.dataset.bulk === "enable" })));
        for (const row of root.querySelectorAll("[data-trigger]")) {
            const key = row.dataset.trigger;
            const input = row.querySelector("[data-select]");
            input.addEventListener("change", () => {
                if (input.checked) this.selected.add(key);
                else this.selected.delete(key);
                this.updateSelection();
            });
            row.querySelector("[data-toggle]").addEventListener("click", () =>
                this.changeEntries([key], entry => ({ ...entry, enabled: entry.enabled === false })));
            row.querySelector("[data-edit]")?.addEventListener("click", () => this.openEditor(key));
        }
        this.applySearch();
        this.updateSelection();
        root.querySelector(".rsa-effects-list").scrollTop = this.scrollTop;
    }
}
Hooks.once("init", () => {
    game.settings.register(ID, SETTING, { scope: "world", config: false, type: Object, default: {} });
    game.settings.registerMenu(ID, "reactionTriggerTable", {
        name: "Reaction Triggers", label: "Open Reaction Triggers",
        hint: "Configure pauses for the existing reaction features.",
        icon: "fa-solid fa-hand", type: ReactionTriggerTable, restricted: true
    });
    globalThis.Ugmuls55eAutomationReactionTriggers = { allows: allowsReactionPause };
});

let shortcut;
Hooks.on("renderCompendiumDirectory", (_app, html) => {
    if (!game.user.isGM) return;
    const root = html instanceof HTMLElement ? html : html?.[0];
    if (!root || root.querySelector(".rsa-open-reaction-triggers")) return;
    const anchor = root.querySelector(".rsa-open-trigger-library, .rsa-open-spell-manager, .open-compendium-browser");
    const effects = root.querySelector(".rsa-open-trigger-library");
    const actions = root.querySelector(".header-actions");
    if (!anchor && !actions) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "rsa-open-reaction-triggers";
    button.style.cssText = "flex:0 0 100%;width:100%;";
    button.innerHTML = '<i class="fa-solid fa-hand" aria-hidden="true"></i> Open Reaction Triggers';
    button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        if (!game.user.isGM) return;
        shortcut ??= new ReactionTriggerTable();
        shortcut.render({ force: true });
        shortcut.bringToFront?.();
    });
    if (effects ?? anchor) (effects ?? anchor).insertAdjacentElement("afterend", button);
    else actions.append(button);
});
