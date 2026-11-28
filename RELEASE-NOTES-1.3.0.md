# Ugmuls 5.5e Automation v1.3.0

## Reaction Triggers

- Open **Reaction Triggers** from the compendium directory or the module’s options. Search by feature or checkpoint and enable or disable pauses individually or in bulk. Turning off a pause still lets players use eligible card controls manually.
- Use **Create New Trigger** to drop a custom item or chat card, choose an activity, and search **Copy From** for a supported checkpoint. Choose whether the shortcut spends a Reaction. Foundry uses the item’s configured resource costs, and the shortcut stays out of the reaction row when those resources are exhausted.
- **Shield-style** shortcuts apply the item’s self effect and recheck the hit with the original attack dice. **Warding Flare-style** shortcuts apply disadvantage before reveal, with normal advantage cancellation. Other supported presets offer the linked native activity at their checkpoint. Hover over a custom reaction icon to read its description.

## Spells, targeting, and Rogue features

- **Spirit Guardians** uses **Cast Spell** to place the aura and **Spirit Guardians Save** for enemies already inside, enemies entering, and enemies ending their turns inside. The aura applies Half Speed to enemies and keeps damage scaling from the original cast.
- **Stinking Cloud** and **Incendiary Cloud** use their updated save activities. **Aura of Life**, **Jallarzi’s Storm of Radiance**, and **Nature’s Sanctuary** recover their aura effects with the updated Player’s Handbook.
- **Retarget** hides after a spell or buff applies its effect. **Undo Effect** reopens targeting when the application is cleared.
- **Cunning Strike** shows Trip’s Prone icon on the token. Poison prompts its end-of-turn Constitution save with the updated book’s Poisoned effect. Thieves can select **Stealth Attack** to restore Hiding after the attack. The end-of-turn cover or obscurity check remains manual.
- Completing an attack roll or casting a spell removes native Hiding and the Hiding effects from Hide and Cunning Action.

## Compatibility and updating

- **Foundry VTT 14**, with **14.371** listed as verified.
- **D&D5e 6.1.0 or later**, with **6.1.2** listed as verified.
- **Automated Conditions 5e** and **Dice So Nice!** are required. Keep an active GM connected for shared reactions and effect application.
- The official **Player’s Handbook (2024) 3.0.0** is the target for the updated book activities. Updating the book leaves existing owned items in place.
