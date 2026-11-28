// Configuration recipes only: no PHB spell text, activities, or effect data.
export const STARTER_SOURCE = "Based on Ugmul's Foundry Player's Handbook spell setup. Review against your installed spell version.";
export const STARTER_SPELLS = {
    "Hunger of Hadar": {
        triggers: [
            { name: "Start-turn damage", activity: "Start of Turn Damage", events: ["tokenTurnStart"], targeting: "everyone" },
            { name: "End-turn save", activity: "End of Turn Save", events: ["tokenTurnEnd"], targeting: "everyone" }
        ], regionEffects: []
    },
    "Spirit Guardians": {
        triggers: [{ name: "Entry and end-turn save", activity: "Spirit Guardians Save", preserveCastScaling: true, events: ["tokenEnter", "tokenTurnEnd"],
            targeting: "hostilesOnly", oncePerTurn: true, shareCardPerTurn: true }], regionEffects: []
    },
    "Moonbeam": {
        triggers: [{ name: "Entry and end-turn save", activity: "Save", events: ["tokenEnter", "tokenTurnEnd"],
            targeting: "everyone", oncePerTurn: true, shareCardPerTurn: true }], regionEffects: []
    },
    "Grease": {
        triggers: [{ name: "Entry and end-turn save", activity: "Save", events: ["tokenEnter", "tokenTurnEnd"], targeting: "everyone" }],
        regionEffects: []
    },
    "Spike Growth": {
        triggers: [{ name: "Movement damage", activity: "Damage", events: ["tokenMoveIn", "tokenMoveWithin", "tokenMoveOut"],
            targeting: "everyone", oncePerTurn: true, shareCardPerTurn: false, movementDamage: true, movementIncrement: 5 }], regionEffects: []
    },
    "Fog Cloud": {
        triggers: [{ name: "Entry activity", activity: "Use", events: ["tokenEnter"], targeting: "everyone", oncePerTurn: false }],
        regionEffects: []
    },
    "Conjure Animals": {
        triggers: [{ name: "Entry and end-turn save", activity: "Save", events: ["tokenEnter", "tokenTurnEnd"],
            targeting: "hostilesOnly", oncePerTurn: true, shareCardPerTurn: true }], regionEffects: []
    }
};

export function addStartingSpells(table, randomID) {
    const result = structuredClone(table ?? {});
    const added = [];
    for (const [name, recipe] of Object.entries(STARTER_SPELLS)) {
        if (Object.hasOwn(result, name)) continue;
        result[name] = {
            enabled: false, hideRegionFromPlayers: false, starterSource: STARTER_SOURCE,
            triggers: recipe.triggers.map(trigger => ({ ...structuredClone(trigger), id: randomID(),
                oncePerTurn: trigger.oncePerTurn ?? false, shareCardPerTurn: trigger.shareCardPerTurn ?? false })),
            regionEffects: recipe.regionEffects.map(effect => ({ ...effect, id: randomID() }))
        };
        added.push(name);
    }
    return { table: result, added };
}

const phbRegionEffects = {
    "aura-of-life": ["Aura of Life", "phbeffAuraLife00"],
    "storm-of-radiance": ["Senses Overwhelmed", "phbeffSensesOver"]
};

export async function resolveRegionEffect(config, item, fromUuid) {
    if (config.effectName) {
        const embedded = item.effects?.find(effect => effect.name === config.effectName);
        if (embedded) return embedded;
        if (config.effectUuid) return await fromUuid(config.effectUuid);
        const source = phbRegionEffects[item.identifier ?? item.system?.identifier];
        // Older spell copies embed these effects. PHB 3 supplies standalone sources.
        if (source?.[0] === config.effectName)
            return await fromUuid(`Compendium.dnd-players-handbook.effects.ActiveEffect.${source[1]}`);
        return null;
    }
    return config.effectUuid ? await fromUuid(config.effectUuid) : null;
}

const guardianSlowSources = new Map();
export async function ensureGuardianSlowSource(config, item) {
    if (config.enabled === false || config.effectUuid || config.effectName !== "Half Speed" ||
        (item.identifier ?? item.system?.identifier) !== "spirit-guardians" ||
        !item.actor || !item.isOwner) return null;
    const existing = item.effects?.find(effect => effect.name === config.effectName);
    if (existing) return existing;
    if (guardianSlowSources.has(item.uuid)) return guardianSlowSources.get(item.uuid);
    // The current PHB spell no longer supplies this effect. The Region
    // applies and removes copies of this non-transferring source.
    const pending = item.createEmbeddedDocuments("ActiveEffect", [{
        name: config.effectName,
        img: item.img,
        type: "base",
        transfer: false,
        flags: { "ugmuls-5-5e-automation": { guardianSlowSource: true } },
        duration: { value: null, units: "seconds" },
        system: { changes: [{ key: "system.attributes.movement.speed", type: "multiply", value: "0.5" }] }
    }]).then(([effect]) => effect);
    guardianSlowSources.set(item.uuid, pending);
    try { return await pending; }
    finally { guardianSlowSources.delete(item.uuid); }
}
