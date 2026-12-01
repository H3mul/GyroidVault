# GyroidVault

[![Version](https://img.shields.io/badge/version-2.5.0-blue.svg)](https://github.com/TeeCodeDev/GyroidVault/releases)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-purple.svg)](LICENSE)
[![Docker](https://img.shields.io/badge/docker-ghcr.io-cyan.svg)](https://github.com/TeeCodeDev/GyroidVault/pkgs/container/gyroidvault)
[![Website](https://img.shields.io/badge/website-gyroidvault.com-emerald.svg)](https://gyroidvault.com)

**GyroidVault** is a fast, self-hosted 3D model vault and slicing workspace built for 3D printing enthusiasts, makers, and print farm owners. Organize your STL, 3MF, STEP, and G-Code files on your own hardware, inspect multi-part assemblies in a calm 3D studio, measure exact physical dimensions in millimeters, and send slices directly to your printers.

🌐 **Official Website:** [gyroidvault.com](https://gyroidvault.com)  
📖 **Documentation & Wiki:** [GitHub Wiki](https://github.com/TeeCodeDev/GyroidVault/wiki)

---

## What's New in v2.5.0

- 🛡️ **Unmounted Storage & Disk Sync Protection (PR #90):** Prevents database purging when library paths, network shares (NFS/SMB), or NAS arrays (Unraid/TrueNAS) are unmounted, inaccessible, or empty during sync. (Contributed by [@zampierilucas](https://github.com/zampierilucas))
- 🖥️ **Full-Height 3D Studio Canvas (PR #88):** Responsive `.viewer-fill` canvas scaling on desktop, 1440p, and 4K displays (`max(400px, calc(100vh - 424px))`), eliminating wasted space while preserving mobile usability. (Contributed by [@zampierilucas](https://github.com/zampierilucas))
- 🎯 **Intuitive 3D Orbit Controls (PR #89):** Auto-rotation immediately stops upon mouse drag, zoom, or pan interaction, preventing model angle drift. (Contributed by [@zampierilucas](https://github.com/zampierilucas))
- 🧪 **47 Automated Pre-Release Verification Tests:** Full end-to-end and static safety coverage across all core functionality, security headers, and regression guards.

## What's New in v2.4.0

- 🤖 **Native Model Context Protocol (MCP) Server:** Built-in zero-dependency MCP server operating over Server-Sent Events (`/api/mcp/sse`) and stdio (`npm run mcp`). AI assistants like Claude Desktop and Cursor can search models, inspect specs, retrieve slicer links, and manage model metadata directly. Includes a dedicated Settings configuration tab with 1-click client configs.
- 🎨 **3MF Multi-Color Studio & Parts Drawer:** Support for embedded multi-color filament paints and vertex colors in 3MF models. Features an 'Original 3MF Colors' palette swatch and an interactive Parts Drawer with individual mesh visibility toggles (`👁️`) for multi-body assemblies.
- 🏷️ **Smart Model Versions Hierarchy:** Automatic detection of newer iterations, an amber alert banner on older versions linking to the latest release, `LATEST`/`NEWER`/`OLDER` version badges, and model cards that navigate directly to the newest release.
- 💾 **1-Click Backup Restore (`POST /api/system/restore`):** Direct web-based restore from previously exported `.zip` archives, complete with SQLite database validation and automatic `.bak` safety backups.
- 📐 **Gallery Grid Density & Customizable Badges:** Choose between *Compact*, *Comfortable*, and *Large* grid densities in UI Settings, alongside granular toggles for format badges, file counts, and print status.
- ⚡ **Automatic 3D Thumbnail Snapshots:** Automatically generates canvas snapshots for models without cover images, plus a batch thumbnail scanner in Maintenance settings.
- ✍️ **Multi-line Print Tips:** Preserves linebreaks and formatted paragraphs in model print tips (`white-space: pre-wrap; word-break: break-word;`).
- ☀️ **Light Mode Polish:** High-contrast enhancements across Settings category lists, 3D Studio part dropdowns, and sidebar active navigation.

## What's New in v2.3.0

- 🎨 **Customizable UI & Themes:** Dedicated *User Interface* tab in Settings with 6 visual themes (Dark Glass, Slate, Midnight, Light, OLED High Contrast, Cyberpunk) and 6 vibrant accent colors with instant live switching.
- ⚙️ **Granular Module Toggles & Landing View:** Tailor your sidebar and workspace. Toggle categories, collections, tags, favorites, browse explorer, statistics, format pills, print history, or printers off if you don't use them. Choose your landing view (Models, Browse, Collections).
- 🔑 **OpenID Connect (OIDC) Single Sign-On (SSO):** Native SSO for Keycloak, Authentik, Authelia, and Okta with auto-provisioning and role mapping.
- 📂 **Library Scan Modes (Folder Mode vs. File Mode):** Choose between grouping subfolders into unified multi-part models (assemblies) or indexing standalone 3D files with automatic companion image/gcode pairing, plus native root-file grouping.
- 🌙 **Spin-Down Friendly Disk Sync (NAS / Unraid):** Fully configurable library disk sync interval, or set to 0 to completely disable periodic disk wakeups for sleeping hard drives.
- 🖨️ **Creality Print Slicer Integration:** 1-click slicing deep-link support (`crealityprint://`) alongside OrcaSlicer, Bambu Studio, Elegoo Slicer, and Cura.
- 💬 **Model & Folder Name Tooltips:** Hovering over truncated model or folder names now displays their full title instantly.
- 🛡️ **1-Click SQLite & Thumbnail Backup:** Instant single-click `.zip` archive download of your database and custom thumbnails for secure offsite backup.

## Screenshots

<table style="border: none; border-collapse: collapse; width: 100%;">
  <tr>
    <td style="padding: 6px; border: none; width: 50%;">
      <img src="screenshots/library-grid.png" alt="Library Grid View & Collages" style="border-radius: 8px; width: 100%;">
      <p align="center"><em>Library Grid with Dynamic 2x2 Collages & Quick Tags</em></p>
    </td>
    <td style="padding: 6px; border: none; width: 50%;">
      <img src="screenshots/studio-model-detail.png" alt="Studio 2.0 Model Detail Workspace" style="border-radius: 8px; width: 100%;">
      <p align="center"><em>Studio 2.0 2-Column Workspace with mm Dimensions</em></p>
    </td>
  </tr>
  <tr>
    <td style="padding: 6px; border: none; width: 50%;">
      <img src="screenshots/studio-pawn.png" alt="Interactive 3D Studio & Filament Swatches" style="border-radius: 8px; width: 100%;">
      <p align="center"><em>Interactive 3D Studio with Real-time Filament Swatches</em></p>
    </td>
    <td style="padding: 6px; border: none; width: 50%;">
      <img src="screenshots/GyroidVault-Dashboard_page.png" alt="Dashboard Statistics" style="border-radius: 8px; width: 100%;">
      <p align="center"><em>Dashboard Statistics & Material Usage Tracking</em></p>
    </td>
  </tr>
</table>

---

## Core Features

- **3D Interactive Studio:** Smooth WebGL rendering for STL and 3MF files with isometric presets, wireframe, X-ray inspection, and 1-click thumbnail snapshot generation (`Cover`).
- **Interactive G-Code Previewer:** Inspect toolpaths layer by layer with live layer counts, Z-heights, auto-centered camera framing, and nozzle/bed temperature readouts.
- **Scale Ready for 2TB+ Libraries:** Optimized SQLite indexing and throttled batch disk writes handle tens of thousands of models without UI lag or memory exhaustion.
- **Moonraker & Klipper Integration:** Connect your 3D printers and upload sliced G-Code files straight to your printer with a single click.
- **Power Batch Editing:** `Ctrl+Click` or `Shift+Click` to select dozens of models at once for bulk tagging, category re-assignment, or collection grouping.
- **Folder Watching & Direct Browsing:** Point GyroidVault to your existing 3D print folders on NAS/Unraid shares. It indexes non-destructively without forcing strange directory structures.
- **Duplicate File Finder:** Scans your library with SHA-256 hashes to uncover identical copies eating up drive space.
- **Role-Based Access Control (RBAC):** Admin, Uploader, and Viewer permissions. Keep private collections safe while letting family or team members browse read-only.
- **Expiring Public Share Links:** Generate secure, timed links to share specific models without giving access to your entire library.
- **Custom Metadata Fields:** Add custom key-value pairs (designer, license, print orientation notes, nozzle size) tailored to your workflow.

---

## Quick Start (Docker Compose)

The recommended installation method is using Docker Compose:

```yaml
services:
  gyroidvault:
    image: ghcr.io/teecodedev/gyroidvault:latest
    container_name: gyroidvault
    ports:
      - "3457:3000"
    volumes:
      - ./data:/app/data
      - /path/to/your/3dprints:/library
    environment:
      - NODE_ENV=production
      - PORT=3000
      - LIBRARY_PATH=/library
    restart: unless-stopped
```

1. Replace `/path/to/your/3dprints` with the directory path where your 3D files live.
2. Start the service:
   ```bash
   docker compose up -d
   ```
3. Open your browser and go to `http://localhost:3457` (or your server IP).

> 💡 **Unraid Users:** GyroidVault is available directly in the Unraid Community Applications store. Search for `GyroidVault` to install with pre-configured templates!

---

## Initial Setup

### 1. Register the Administrator
The first user account created on a fresh GyroidVault installation is automatically promoted to **Administrator**. No invite code is required for the initial setup.

### 2. Optional: Configure SMTP Mail
To enable password recovery and email invites:
1. Log in as **Administrator**.
2. Go to **Settings** → **SMTP & Mail**.
3. Fill in your SMTP host, port, credentials, and from-address, then click **Send Test Email**.

### 3. Connect Moonraker / Klipper Printers
1. Go to **Settings** → **Printers**.
2. Add your printer name, Moonraker HTTP URL (e.g., `http://192.168.1.50:7125`), and optional API key.
3. You can now send G-Code files straight to your printer from any model detail page!

---

## Manual Installation (Without Docker)

For running directly on bare metal or custom homelab environments:

```bash
# 1. Clone the repository
git clone https://github.com/TeeCodeDev/GyroidVault.git
cd GyroidVault

# 2. Install dependencies (Node.js 18+ required)
npm install

# 3. Setup configuration
cp .env.example .env

# 4. Start the server
npm start
```

---

## Import from a URL (Printables, Thingiverse, MakerWorld)

In **New Model**, paste a model page URL and click **Import**. The title, description, source link and tags are filled in (including an origin tag such as `source:printables`) and any downloadable files are listed. Edit anything, then **Create Model**; the files and cover image are downloaded in the background and show up on the model page.

- **Printables:** full import (metadata, tags, cover, files). No account needed.
- **Credentials in the UI:** admins can set the Thingiverse token, the MakerWorld token and the FlareSolverr URL under **Settings → System → Import credentials**, no restart needed. Tokens are write-only (stored like the SSO client secret and SMTP password: never shown again, an empty field keeps the saved value, *Remove saved token* deletes it). A value saved there overrides the matching environment variable below. Like the rest of the database, they are included in backups.
- **Thingiverse:** requires an API token. Create an app token at [thingiverse.com/apps/create](https://www.thingiverse.com/apps/create) and save it in Settings or set it on the server as `THINGIVERSE_TOKEN`. Without it a Thingiverse import fails immediately with a prompt to add the token (Thingiverse's pages sit behind a bot challenge, so there is no token-less mode). With a token you get title, description, tags, cover and files.
- **MakerWorld:** requires your account token for downloads (the public API serves metadata, but the `.3mf` download answers "Please log in"). Sign in at makerworld.com, copy the value of the `token` cookie (browser dev tools → Cookies) and save it in Settings or set it on the server as `MAKERWORLD_TOKEN`; it lasts about 3 months, after which imports fail with a "rejected the account token" prompt. You get title, description (with license), tags, cover and one `.3mf` per published print profile, named `<profile title> [<profile id>].3mf`. Downloads use your account, so respect each model's license and MakerWorld's terms.
- **Sites that block your network:** imports identify themselves honestly (`GyroidVault-Importer/1.0`). Some sites serve a bot-protection challenge to that from certain networks; the model is still created, the cover shows as a note ("could not be downloaded") and file failures name the bot protection. `INGEST_USER_AGENT` replaces the User-Agent for your own instance; whether to present a different one to a site that is challenging automated clients is your decision and responsibility.
- **Optional FlareSolverr:** if a site's Cloudflare challenge blocks your server, set `FLARESOLVERR_URL` (or the Settings field; for example `http://flaresolverr:8191`) to a [FlareSolverr](https://github.com/FlareSolverr/FlareSolverr) instance you run. After a challenged response the importer asks it to load the URL once, then repeats the request itself with FlareSolverr's browser User-Agent and any cookies it holds for that host (FlareSolverr only supplies those; files are still downloaded by GyroidVault). Often its browser is not challenged at all, so there is no clearance cookie and the User-Agent alone is what makes the site accept the request; if the repeated request is still challenged, the import fails with a message saying so. It is only used for `thingiverse.com`, `printables.com`, `makerworld.com`, `bambulab.com` (MakerWorld's API and signed file host) and `bblmw.com` (its image CDN) unless you widen `FLARESOLVERR_HOSTS` (comma-separated domains), and solved clearances are cached per host. This works around the site's bot protection, so enabling it is your decision and responsibility; it is off by default.
- **MakerWorld behind Cloudflare:** Cloudflare can reject a clearance replayed by GyroidVault because it ties it to the browser's TLS fingerprint. With FlareSolverr configured, MakerWorld's metadata and download-link requests then fall back to FlareSolverr's own browser (your token is sent there as a `token` cookie for `makerworld.com`, never to other hosts). The file itself is still downloaded by GyroidVault from the signed link; if that host is challenged too, download the `.3mf` in your browser and upload it to the model instead.
- **Other sites:** pages that expose OpenGraph/JSON-LD metadata give title and description; sites that block automated access (e.g. Thangs) cannot be imported and you fill the form in by hand.
- **One click from the model page:** drag the *Send to GyroidVault* link from the New Model dialog to your bookmarks bar. It opens `#/import?url=<page>` on your instance.
- **API:** `POST /api/ingest/preview {url}`, `POST /api/ingest {url, auto_rename?, allow_duplicate?, download_files?, file_ids?}` (creates the model and starts a download job), `GET /api/ingest/jobs/:id`, `POST /api/ingest/jobs/:id/retry`. Requires an uploader or admin account.
- **Limits:** `INGEST_MAX_FILE_MB` (default 200) and `INGEST_MAX_TOTAL_MB` (default 500). Only normal model/slicer/archive/image file types are downloaded, executables are rejected, and private or local network addresses are refused.

### Keeping imported models up to date

Models imported from Printables, Thingiverse or MakerWorld are tracked. About once a day (**Settings → Source Update Check Interval**, `0` disables) GyroidVault checks each tracked model's source and flags it when the author changed the files. Nothing is ever downloaded automatically.

- **What counts as an update:** a changed file list (new, removed, renamed or re-uploaded files). Title/description/tag edits alone only offer **Refresh metadata**. A same-size replacement of a file with the same id cannot be detected.
- **Model page:** an *Update available* banner with **Update from source…**, **Dismiss**, **Check now** and a link to the source. Library cards show an *Update* badge and the toolbar has an *Updates available* filter.
- **Update from source** shows what changed, then creates a **new version** of the model (it becomes the latest; your current version and its files stay untouched). Unchanged files are copied from your current version, only new or changed files are downloaded. Your own edits to the title and description are kept, and your category, print tips and tags carry over. If no file can be fetched, no version is created.
- **Re-import:** the model page also has a **Re-import…** action that works even when the model is up to date (or untracked, with a supported source link). It creates a new version and downloads every file again instead of copying unchanged ones, which covers what the file list cannot show (for example a same-size file replaced upstream, or a damaged local copy). Your current version is never changed.
- **Existing models:** use **Track updates** on any model whose source link is a Printables, Thingiverse or MakerWorld page. Models imported before tracking existed are checked against their creation date and labelled as an estimate.
- **Politeness:** checks run one at a time with a pause between requests, at most 50 models per pass, back off after failures and skip a site that rate-limits. A missing source page is only reported after three consecutive misses, and nothing is deleted.
- **MakerWorld:** needs `MAKERWORLD_TOKEN` for checks and updates, like Thingiverse.
- **Thingiverse:** needs `THINGIVERSE_TOKEN` for checks and updates too; without it they fail with a prompt and nothing changes. Models imported before the token was required are baselined by their next check once a token is set.

## Security & Privacy
 
- **100% Local & Self-Hosted:** Everything lives on your own storage in a lightweight SQLite database. No mandatory cloud accounts, no third-party trackers, no telemetry.
- **Strict Path Confinement:** File reads and uploads stay strictly inside your configured `LIBRARY_PATH` — no directory escaping.
- **Brute-Force Protection:** Rate limiting on logins and sensitive actions. Malicious IPs are temporarily blocked and can be inspected or unblocked from admin settings.
- **Session Tokens & Safe Queries:** Parameterized database queries and securely generated session secrets keep your vault private.

---

## Slicer URL Handlers

GyroidVault supports direct 1-click file launching into major slicers via desktop URI protocols:
- **OrcaSlicer:** `orcaslicer://`
- **Bambu Studio:** `bambustudio://` (automatic on-the-fly .3mf packaging for raw STL files)
- **Creality Print:** `crealityprint://`
- **Elegoo Slicer:** `orcaslicer://`
- **Ultimaker Cura:** `cura://`
- **PrusaSlicer:** `prusaslicer://`

## Community & Support

- **Bug Reports & Feature Requests:** [GitHub Issues](https://github.com/TeeCodeDev/GyroidVault/issues)
- **Official Documentation:** [GyroidVault Wiki](https://github.com/TeeCodeDev/GyroidVault/wiki)
- **Website:** [gyroidvault.com](https://gyroidvault.com)
- **Support the Project:** If you enjoy using GyroidVault, you can support ongoing maintenance via [Ko-fi](https://ko-fi.com/D1D51ZGUNL).

---

## License

GyroidVault is open-source software licensed under the **GNU Affero General Public License v3.0 (AGPL-3.0)**. See the [LICENSE](LICENSE) file for complete details.
