const CORE_ACTORS = "Compendium.dnd5e.actors24.Actor.";
const BOOK_ACTORS = "dnd-players-handbook.actors";
const STEEDS = new Set(["phbostCelestial0", "phbostFey0000000", "phbostFiend00000"]);

export function useHandbookSteedProfile(activity, profile) {
    const item = activity?.item;
    if (activity?.type !== "summon" || item?.type !== "spell" ||
        (item.identifier ?? item.system?.identifier) !== "find-steed") return;
    // Potent Dragonmark also converts spells the actor already owns, which
    // carry the dragonmarked casting method without a new grant flag.
    if (item.system?.method !== "dragonmarked" &&
        !item.getFlag?.("dnd5e", "advancementOrigin") && !item.getFlag?.("dnd5e", "cachedFor")) return;
    if (!profile?.uuid?.startsWith(CORE_ACTORS)) return;
    const id = profile.uuid.slice(CORE_ACTORS.length);
    if (!STEEDS.has(id)) return;
    const pack = game.packs?.get(BOOK_ACTORS);
    if (!pack || (pack.indexed && !pack.index.has(id))) return;
    // D&D5e reads the chosen profile immediately after this hook. Resolve the
    // corresponding book actor for this summon without updating the owned spell.
    profile.uuid = `Compendium.${BOOK_ACTORS}.Actor.${id}`;
}

Hooks.once("ready", () => Hooks.on("dnd5e.preSummon", useHandbookSteedProfile));
