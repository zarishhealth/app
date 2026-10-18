# app

The ZarishHealth client: one Tauri v2 project that ships as a desktop application
and, from the same source, as the Android and iOS applications, plus the web UI it
renders. `CATALOGUE.md` §3.5 has the layout; `BLUEPRINT.md` §12 covers
authentication and the scopes the UI has to respect.

The shell embeds `zarish-server` from the `core` repository, so a field laptop runs
the very same API offline.

## Layout

| Path | What it is |
| --- | --- |
| `src-tauri/` | The Rust shell: `tauri.conf.json`, the capability file and `src/{main.rs, lib.rs}` |
| `ui/` | The web UI: `src/shell/` (navigation, status bar, language switch) and `src/modules/` (one directory per workflow screen set) |
| `i18n/` | `en`, `bn` and `my` strings, named by BCP 47 language tag |

`ui/dist` is the directory the shell loads (`frontendDist`). The bundler that
produces it is chosen with the UI tasks; `ui/package.json` therefore has no
dependencies yet.

## Verify

```sh
scripts/check.sh          # rustfmt, json, naming, reuse, gitleaks
scripts/check.sh rust     # only the named check
```

No workflow is committed. `scripts/check.sh` formats the Rust sources with the
pinned toolchain and parses the JSON configuration; it does **not** build the
application, because a Tauri build needs the platform webview libraries
(`webkit2gtk` on Linux and similar), Xcode for macOS and iOS, and the Android SDK
and JDK for Android. The mobile toolchains sit inside the rule 14 build-time-only
exception and are installed by task `P-05`.

## Not done yet

- `src-tauri/icons/` is empty. Add the icon set with `tauri icon <source.png>`
  before the first bundle.
- The UI framework and the bundler are not chosen yet; `ui/src/` holds the module
  directories only.

## Rules

- The capability file is least-privilege: add a permission only in the task that
  needs it, and never `shell:allow-execute` or a filesystem scope wider than the
  application directories.
- No personal or patient data in the UI code, the fixtures or the translations.
- No Java in this repository. Android is built with the JDK under the rule 14
  build-time-only exception (`GOVERNANCE.md`); nothing JVM-based is committed, and
  `src-tauri/gen/` stays gitignored.
