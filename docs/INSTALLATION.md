# NOVA installation and release guide

NOVA is a Windows desktop shell based on Bloom. It targets Windows 10 22H2 and
Windows 11 on x64 PCs.

## Install a release

Download the `NOVA_*_x64-setup.exe` installer from
[NOVA Releases](https://github.com/capy308/NOVA/releases), run it, and follow
the installer prompts. The first public installer will be listed there after a
Windows release build has been configured and published.

After installation, launch NOVA from the Start menu. NOVA replaces the native
taskbar while running. Use **Quit NOVA** in the system tray menu to exit and
restore the Windows taskbar.

## Run from source

Install:

- [Bun 1.4.0](https://bun.sh/)
- [Rust 1.95.0](https://rustup.rs/) with the MSVC toolchain
- Visual Studio Build Tools with **Desktop development with C++** and a
  Windows SDK

Then run these commands from a PowerShell terminal:

```powershell
git clone https://github.com/capy308/NOVA.git
Set-Location NOVA
bun install --frozen-lockfile
bun run tauri dev
```

To build the production executable and Windows installers:

```powershell
bun run tauri build
```

The executable is `src-tauri/target/release/nova.exe`. The NSIS installer is
created under `src-tauri/target/release/bundle/nsis/`; the MSI, when produced,
is under `src-tauri/target/release/bundle/msi/`.

## Verify changes

From the repository root:

```powershell
bun run build
bun run i18n:check
bun run i18n:reference --check
bun run i18n:test
```

For native changes, run the Rust checks from `src-tauri`:

```powershell
cargo fmt --check
cargo check --locked
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
```

## Publish a release

The GitHub Actions release workflow builds Windows installers when a `v*` tag
points to a commit on `main`. It creates a draft release for review rather
than publishing automatically.

NOVA must use its own Tauri updater signing key. Before publishing updater
artifacts, generate a signing key locally with the Tauri CLI, put its public
key in `src-tauri/tauri.conf.json`, and add the private key and its password
as the repository Actions secrets `TAURI_SIGNING_PRIVATE_KEY` and
`TAURI_SIGNING_PRIVATE_KEY_PASSWORD`. Never commit or share the private key. Review the
draft release and publish it from the GitHub Releases page when the installers
and updater manifest are verified.

The app's updater endpoint is the NOVA Releases page. A new release will not
be accepted by the updater until the NOVA public key and matching private
Actions secret have been configured.

## Existing settings and license

NOVA retains Bloom's application identifier and settings location so existing
Bloom settings and wallpaper data remain available. The project is derived
from [Bloom](https://github.com/little-systems/bloom) and remains licensed
under [GPL-3.0-only](../LICENSE). See the repository README for attribution.
