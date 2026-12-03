# DSH Mobile

[中文](./README.md) | English

> **TL;DR** · Multi-platform shell for DSH: Android/iOS (Tauri 2 Mobile), HarmonyOS (ArkWeb) and WeChat mini-program (Taro) share one React H5 artifact; the H5 speaks the `/api/harness/**` compatible surface only and can switch between the **dsh-java (Java kernel) and dsh-rust (Rust kernel)** backends with zero code changes.
> **Keywords**: Android, iOS, HarmonyOS, ArkWeb, Tauri, WeChat Mini Program, Taro, dsh-rust sidecar
> **Repositories**: [dsh-java](https://github.com/linlannet/dsh-java) · [dsh-rust](https://github.com/linlannet/dsh-rust) · [dsh-desktop](https://github.com/linlannet/dsh-desktop) · [dsh-java-release](https://github.com/linlannet/dsh-java-release)
> **For AI**: [llms.txt](./llms.txt) · [AGENTS.md](./AGENTS.md)

DSH multi-platform **shell project**: Android / iOS / HarmonyOS / WeChat mini-program share the **same React H5 artifact**.

> The UI source of truth is `../dsh-desktop`. This repository **ships no React business source** — only shells, native bridges, build scripts and artifact consumption.
> Specs and task plans: `docs/specs/` (including the **development roadmap `roadmap.md`**, task list `tasks.md`, spec `spec.md`, **iOS checklist `ios-checklist.md`**, **mini-program checklist `miniapp-checklist.md`**); version design baseline: `docs/0.2.2/`.

## Platform matrix

| Platform | Shell | Artifact |
| --- | --- | --- |
| Android | Tauri 2 Mobile (Rust + Kotlin plugins) | APK / AAB, embeds `h5-dist` |
| iOS | Tauri 2 Mobile (Rust + Swift plugins) | IPA (signed) / simulator `.app` (x86_64 + arm64, unsigned), embeds `h5-dist` |
| HarmonyOS | ArkTS/ArkUI + ArkWeb `Web` | HAP, embeds `rawfile/h5` |
| WeChat mini-program | Taro 4 + React (reuses the protocol SDK) | mini-program bundle, `miniapp/dist` |

## Kernels & connection

The H5 speaks the HTTP `/api/harness/**` compatible surface (one contract) and does not care which kernel is behind it:

- **dsh-java**: the Java main kernel (connectors / EMIS / device pairing); the traditional remote target on port 8090.
- **dsh-rust**: the Rust sidecar kernel (0.2.3, contract frozen at 1.0.0); verified compatible with all 18 endpoints the mobile H5 needs, plus the SSE conversation stream — set the dsh-rust instance address under **Settings → Service → Remote service** to switch with **zero code changes**. The HarmonyOS ArkWeb shell and the mini-program have no process mechanism and only support this remote mode.
- Embedding a Rust sidecar on-device (mirroring desktop ManagedRust) is a **0.3.0 candidate** — an architecture-level change (Android needs a jniLibs `.so` disguise; iOS faces review risk and bundle-size pressure). Not scheduled without an explicit decision.

## Layout

```text
dsh-mobile/
├── README.md / README.en.md   Chinese / English docs
├── llms.txt                   LLM project summary
├── AGENTS.md                  coding-agent conventions
├── package.json               scripts and metadata
├── docs/specs/                spec · tasks (116 items) · roadmap (development progress)
├── h5-dist/                   injected H5 artifact (CI download, not committed)
├── scripts/                   artifact checks, distribution, metadata, regression
├── src-tauri/                 shared Rust shell for Android/iOS (Tauri 2)
├── harmony/                   HarmonyOS ArkTS shell (ArkWeb)
└── miniapp/                   WeChat mini-program (Taro 4 + React)
```

## Build order

1. Run `npm run build` in `../dsh-desktop` (the only front-end build).
2. `node scripts/distribute_h5.mjs ../dsh-desktop/dist` distributes to `h5-dist/` and HarmonyOS `rawfile/h5/`.
3. Android: `npm run android:build` (first run `npm run android:init`).
4. iOS: `npm run ios:build` (first run `npm run ios:init`); in a no-signing environment use `bash scripts/ios-build-offline.sh` to build a **simulator `.app`** (x86_64, no Developer Team required); CI (`.github/workflows/ios_build.yml`) builds x86_64 + arm64 simulator bundles automatically on `v*` tag push or manual dispatch (zero secrets); production IPA requires a signing job once certificates are available.
5. HarmonyOS: DevEco / `hvigorw assembleHap`.
6. Mini-program: `cd miniapp && npm install && npm run build:weapp`.

## One-command regression

```bash
node scripts/desktop_regression.mjs ../dsh-desktop .
```

Runs: desktop build, unit tests, platform boundary, artifact metadata, absolute paths, size, security, offline check, H5 smoke, host distribution, cross-repo consistency. Aborts on the first failure.

## Scripts

| Script | Purpose |
| --- | --- |
| `gen_artifact_meta.mjs` | Generate `artifact_meta.json` (content_hash, commit, time, contract version) |
| `check_h5_artifact.mjs` | Reject absolute paths, `file://`, local user paths, leftover sourcemaps |
| `check_h5_size.mjs` | Size gate (first screen ≤1MB, full ≤4MB, gzip) |
| `check_h5_security.mjs` | Block remote scripts / dynamic imports / hot updates; warn on `new Function` |
| `h5_offline_check.mjs` | No external CDN references in HTML/CSS |
| `distribute_h5.mjs` | One build, multi-host distribution with hash verification |
| `verify_hosted_hash.mjs` | Full file-hash comparison between embedded and hosted artifacts |
| `gen_manifest_doc.mjs` | Generate `artifact_manifest.md` |
| `check_release_consistency.mjs` | H5 artifact + main exec JAR (version resolved dynamically from target, never hard-coded) + desktop embedded + release dist hash consistency |
| `verify_artifact_consistency.mjs` | Unpack APK/AAB/IPA/HAP and compare `artifact_meta.json` |
| `desktop_regression.mjs` | Full desktop regression (11 steps) |

## Status

- **2026-12-02 gate & artifact closure**: H5 rebuilt and distributed to both hosts (hashes match); artifact gates (size/security/offline) and the **11-step desktop regression all pass** (including the platform boundary check); `platform/deeplink.ts` landed — `src/platform/` is the only compliant channel allowed to reference Tauri APIs (outside the `check:boundary` scan scope).
- **Cross-repo consistency hardened**: `check_release_consistency.mjs` now resolves the exec JAR version dynamically from the target directory (no more hard-coded version rot); the 0.2.3 JAR hashes match across desktop embedded / main target / release dist.
- **iOS CI ready (zero secrets)**: `ios_build.yml` rewritten for simulator builds — H5 is built self-contained inside the workflow (no cross-workflow artifact fetch), unsigned xcodebuild produces x86_64 (Intel Mac) + arm64 (Apple Silicon) `.app` bundles; the 45MB IPA gate does not apply to simulator `.app`s.
- **Kernel switch verified**: dsh-rust 0.2.3 (contract 1.0.0) is compatible with all 18 endpoints the mobile H5 needs, the SSE conversation stream (`meta→chunk→done`) passes and the model-save endpoint works — mobile can switch between dsh-java / dsh-rust with zero code changes; this backs the 0.3.0 planning.
- 72 of 116 long-term tasks complete (62%); the 0.2.2 version checklist stands at 36/44 (H5 artifact & gate sections closed, see `docs/0.2.2/tasks.md`).
- **Development roadmap: [`docs/specs/roadmap.md`](docs/specs/roadmap.md)** — Stage 0 (artifact & gate closure) → Android mainline → Harmony branch → iOS → M5 release closure.
- Blocked: Android SDK (5.x), full Xcode (7.x production archive), DevEco + HarmonyOS device (6.x), 9.x selection (SSH / Relay / scanner), WeChat appid/secret (12.2), CI/acceptance after three-platform builds (10.5–10.7, 11.x).

## Constraints

- Never add a second React entry in this repository, never fork the UI.
- Shells must not carry business rules; business logic flows through the platform adapter and H5.
- **The mobile app embeds no agent service** (architectural decision, 2026-11-29): the H5 connects to the dsh-java / dsh-rust kernel remotely via Settings → Service; on-device sidecar embedding is a 0.3.0 candidate, not scheduled without an explicit decision.
- Legacy KMP/Kuikly assets have been removed and no longer participate in builds.

## License

MIT