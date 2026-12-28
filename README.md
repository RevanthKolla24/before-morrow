# Before Morrow

An offline first-person browser game about calculus. A harbour town has stopped a few minutes before midnight, and your answers decide how it moves again.

Created by Revanth Kolla.
Made with AI assistance (Claude Code).

**Source-available, not open source.** Non-commercial use only, credit required, no AI training. See [Usage rules](#usage-rules).

## Play

Download `Play Before Morrow.html` and double-click it. That one file is the whole game: no install, no internet, no server. Use a current Chrome, Edge or Safari, and keep paper and a pencil beside you.

| Key | Does |
| --- | --- |
| W A S D | walk (Shift to hurry) |
| mouse, drag or ← → | look |
| E | whatever is in front of you |
| Tab | menu: map, topics, record, settings |
| 1 2 3 | answer, when someone waits for one |
| Esc | put things down |

**Saves** live in the browser you play in. Before you move the file, change browser, clear browsing data or switch computers, use Menu → Settings to save a copy.

## Build

```bash
npm ci
npm test
npm run build
```

`src/story.js` contains the whole story. Avoid it if you want to play first.

## Usage rules

Copyright (c) 2026 Revanth Kolla. This is a summary; [LICENSE](LICENSE) is what applies.

| You may | You may not |
| --- | --- |
| Play, study and share the game non-commercially | Sell the game, a modified version, or any code, art, audio or writing taken from it |
| Modify it and share your version non-commercially | Remove the credit, or present this work as your own |
| Reuse parts in non-commercial projects, with credit | Use any part to train, fine-tune or evaluate AI models |

The license is the [PolyForm Noncommercial License 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.md), subject to the AI and Data Mining License Condition in [LICENSE](LICENSE). It covers code, art, audio, writing and math problems alike.

For commercial use or any other permission, open an issue and ask first.

### How to credit

If you share the game or any part of it, include the license terms (`LICENSE` and the `LICENSES` folder) and keep this line exactly:

```text
Required Notice: Before Morrow, Copyright (c) 2026 Revanth Kolla (https://github.com/RevanthKolla24/before-morrow)
```

Please also credit it where people will see it, such as a credits screen or README, and say what you changed:

> Based on "Before Morrow" by Revanth Kolla, https://github.com/RevanthKolla24/before-morrow

### No AI training or data mining

No part of this project may be used to train, fine-tune or evaluate AI or machine learning models, or be included in a dataset or corpus for those uses or for text and data mining. This covers source code, art, audio, writing and every other asset, and it applies to non-commercial and research users too.

All text and data mining rights are expressly reserved, including under Article 4(3) of Directive (EU) 2019/790. Machine-readable reservations are in [`ai.txt`](ai.txt), [`.well-known/tdmrep.json`](.well-known/tdmrep.json) and the metadata of the playable file.

### Third-party components

three.js, KaTeX and the fonts belong to their authors and keep their own licenses. See [THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt).
