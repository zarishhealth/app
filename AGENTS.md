# AGENTS.md — app

**Scope:** this repository. The workspace rules are in
`/home/healthbgd/zarishhealth/GOVERNANCE.md`; where the two disagree, the stricter
rule wins. `CATALOGUE.md` §3.5 has the layout, `BLUEPRINT.md` §12 the auth rules.

## Verify

```sh
scripts/check.sh          # rustfmt, json, naming, reuse, gitleaks
scripts/check.sh rust     # only the named check
```

The script does not build the app: a Tauri build needs the platform webview
libraries, Xcode, or the Android SDK and JDK. When a build cannot run, report it as
**not run** — never as passing.

## Cautions

- **Least privilege.** `src-tauri/capabilities/default.json` carries `core:default`
  only. Every new permission belongs to the task that needs it; never widen a
  filesystem scope to the home directory.
- **Rule 14:** no Java, and nothing JVM-based, in this repository. The Android
  build's JDK is a build-time-only exception and runs only under approval;
  `src-tauri/gen/` and the Gradle wrapper stay gitignored.
- The application identifier is `org.zarish.app`, which is the reverse of
  `zarish.org` — a domain the organization owns. Do not invent another one.
- The CSP in `tauri.conf.json` allows `'self'` and the IPC origin only. Relaxing it
  is a security decision, not a convenience.
- Synthetic data only: no real patient names, identifiers or addresses anywhere,
  including screenshots and translations.
