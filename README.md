# copilot-socratic-tutor

A **GitHub Copilot Plugin** that bundles:

1. **Socratic Tutor Skill** (`skills/socratic-tutor/SKILL.md`) — adapted from [Jane Street's `socratic-tutor`](https://github.com/janestreet/agent_skills/blob/master/socratic-tutor/SKILL.md), turning Copilot into a strict personal tutor using diagnostic placement, 0–5 mastery levels, unprompted recall, spaced review, and a final mixed assessment.
2. **Socratic Tutor Canvas Extension** (`extensions/socratic-tutor/`) — a lazy-activated interactive side-panel dashboard for the GitHub Copilot App with live SSE sync, 0–5 skill bars, misconception tracking, multi-course persistence, EN/ZH toggle, `save state` / `resume from:` import & export, and bidirectional controls that drive the chat directly.

Installing this single plugin automatically installs **both** the skill and the canvas.

## Installation

### Recommended: Install via Marketplace (GitHub Copilot CLI / App)

This repository includes `.github/plugin/marketplace.json`, so you can register it as a marketplace and install the plugin with auto-update support:

```bash
copilot plugin marketplace add waterye/copilot-socratic-tutor
copilot plugin install socratic-tutor@copilot-socratic-tutor
```

### Direct Install (current CLI versions)

```bash
copilot plugin install waterye/copilot-socratic-tutor
```

Or install from a local clone while developing:

```bash
git clone https://github.com/waterye/copilot-socratic-tutor.git
copilot plugin install ./copilot-socratic-tutor
```

Verify installation:

```bash
copilot plugin list
```

Start a new session and say:

- `"Teach me post-quantum cryptography"` / `"教我后量子加密"`
- `"Quiz me on Raft consensus"` / `"考考我 Rust 所有权"`

Copilot automatically loads the `socratic-tutor` skill and opens the **Socratic Tutor** Canvas side panel (in clients with canvas support; terminal CLI falls back to the ASCII skill map).

## Features

- **Lazy Activation (`extension.json`)**: Stays `dormant` with zero background process overhead until the canvas is actually opened.
- **0–5 Mastery Dashboard**: Phase stepper (`Diagnostic → Learning → Review → Final → Mastered`), segmented 0–5 subskill bars, independent check counter (`2+`), unprompted recall status, and spaced-review badges.
- **Bidirectional Study Controls**: Click any subskill to quiz/review, drill a logged misconception, or use the bottom command dock (`Easier`, `Harder`, `Just tell me`, `Spaced Review`, `Resume in Chat`, `Final Assessment`) to send prompts straight to Copilot.
- **Durable Multi-Course Persistence**: Progress is stored outside the plugin cache at `~/.copilot/extensions/socratic-tutor/artifacts/courses.json` (respecting `$COPILOT_HOME`), so saved courses survive plugin updates and restarts.
- **Portable `save state` / `resume from:`**: Export or import compact state blocks with CJK-aligned ASCII skill maps compatible with Jane Street's original skill format.
- **Native App Theme & Zero Dependencies**: Uses Copilot App theme tokens (auto light/dark) with zero external CDN or npm dependencies.

## Repository Structure

```text
copilot-socratic-tutor/
├── .github/plugin/marketplace.json    # Self-hosted Copilot plugin marketplace manifest
├── plugin.json                        # Copilot plugin manifest (skills/ + extensions/)
├── skills/
│   └── socratic-tutor/
│       └── SKILL.md                   # Socratic tutoring prompt + canvas sync instructions
└── extensions/
    └── socratic-tutor/
        ├── extension.json             # Lazy-activation canvas manifest
        ├── extension.mjs              # SDK joinSession wiring, 7 actions, bidirectional triggers
        ├── store.mjs                  # Durable JSON course store + ASCII map + state parser
        ├── server.mjs                 # Loopback HTTP + SSE + REST API
        ├── index.html                 # Side-panel UI shell
        ├── styles.css                 # Copilot-native theme tokens
        └── app.js                     # Interactive EN/ZH frontend
```

## Updating / Uninstalling

```bash
copilot plugin update socratic-tutor
copilot plugin uninstall socratic-tutor
```

## License

MIT License — see [LICENSE](./LICENSE). The core Socratic tutoring prompt in `skills/socratic-tutor/SKILL.md` is adapted from [janestreet/agent_skills](https://github.com/janestreet/agent_skills) (MIT License, Copyright © 2026 Jane Street Group, LLC).
