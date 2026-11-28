# Ugmuls 5.5e Automation v1.3.0

## Features added

- **Reaction Triggers table.** Manage when automation pauses for built-in features. Search by feature or checkpoint and toggle pauses individually or in bulk. Turning off a pause still leaves eligible controls on the card. Open the table from the compendium directory or module options.
- **Create New Trigger.** Add a reaction shortcut for a homebrew item, spell, or feature without waiting for a module update. Drop the item or chat card, choose its activity, and search **Copy From** for a supported workflow. Choose whether it uses a Reaction. The shortcut uses the item’s configured resources and appears as an icon on the paused card. Shield-style and Warding Flare-style workflows can also adjust the triggering attack.
- **Stealth Attack.** Thieves can select this Cunning Strike option to restore Hiding after dealing damage. Check cover or obscurity at the end of the turn as usual.

## Issues fixed after recent updates

- **Spirit Guardians** uses the updated cast and save activities. Enemies already inside save on cast, and enemies in the aura are slowed. Damage keeps the original cast level.
- **Player’s Handbook 3.0.0** support restores saves for **Stinking Cloud** and **Incendiary Cloud** and aura effects for **Aura of Life**, **Jallarzi’s Storm of Radiance**, and **Nature’s Sanctuary**.
- **Cunning Strike** shows Trip’s Prone icon on the token and prompts Poison’s end-of-turn Constitution save with the updated book effect.
- **Retarget** hides after an effect applies and returns after **Undo Effect** clears the application.
- **Hiding** clears when a creature completes an attack roll or casts a spell, including Hiding from Cunning Action.

## Compatibility and updating

- **Foundry VTT 14** and **D&D5e 6.1.0 or later**. The manifest lists Foundry **14.371** and D&D5e **6.1.2** as verified.
- **Automated Conditions 5e** and **Dice So Nice!** are required. Shared reactions and effect application need an active GM.
