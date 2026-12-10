This project includes the unmodified Minecraft game package descriptor from
AetherLabsAI/GameAnything, under the Apache License 2.0 (see LICENSE).

Source: https://github.com/AetherLabsAI/GameAnything/blob/main/gameanything/games/minecraft/game.yaml
Blob: a89bbaddd35901d1db3cbe3cc624a4ab2806a2c6
Retrieved: 2026-12-10.

Igrolaba reads this descriptor for its game adapter metadata. The skin renderer,
chat UI and generation service are new code. GameAnything itself is not installed
or executed. Its build/install/game-launch workflow is not part of this MVP.
Skin PNGs do not require Fabric; the upstream Fabric loader applies to code mods.
