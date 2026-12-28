# Gandhidham Metro 3D — Unity-First Workflow

Unity is now the **primary development target** for new updates. The existing Three.js web build is preserved and kept working as a playable preview.

## Languages & file types

| Role | Language | Where |
| --- | --- | --- |
| Unity gameplay & editor automation | **C#** (primary game language) | `unity-project/Assets/Scripts/*.cs`, `unity-project/Assets/Editor/*.cs` |
| World/landmark data | **JSON** | `unity-project/Assets/Data/*.json` |
| Shaders (when added) | **ShaderLab / HLSL** | `unity-project/Assets/Shaders/` |
| 3D models & textures | **GLB / OBJ / PNG / JPG** (assets, not code) | `unity-project/Assets/Models/`, `Textures/`, `Maps/` |
| Offline GIS/data tooling | **Python** (optional) or **Node.js** | `tools/geo_project.py`, `tools/geo_project.mjs` |
| Unity-native GLB conversion / parity check | **Node.js** | `tools/glb-to-obj.mjs`, `tools/check-world-parity.mjs` |
| Preserved web preview | **JavaScript + Three.js** | `game-3d/` (browsers require JS; do not port this to C#) |

Unity does **not** run Python at runtime; Python is only for offline data processing if installed. On this machine Node.js is installed and Python is not, so `tools/*.mjs` are the active tools. The Unity game code is already C# — no language rewrite of gameplay is needed.

### Geo projection caveat
`tools/geo_project.py` / `.mjs` provide a first-pass WGS84→ENU→tile projection anchored at Oslo Circle (`23.0608323, 70.131647` → tile `144,68`), with `--scale 16` for the web grid and `--scale 12` for Unity. The game tile grid is a compressed/stylized island map, not a 1:1 metric map, so these projections are **approximate diagnostics only** — keep `verification: approximate_*` flags until a calibrated multi-landmark transform is built.

## Source of truth

| Concern | Primary (Unity) | Mirror (Web preview) |
| --- | --- | --- |
| Building/landmark data | `unity-project/Assets/Data/gandhidham_world.json` | `game-3d/world-data.js` and `map-2d/map-data.js` |
| Scene generation | `unity-project/Assets/Editor/GandhidhamWorldBuilder.cs` | `game-3d/src/world/builder.js` |
| Landmark assets | `unity-project/Assets/Models/...` | `game-3d/assets/structures/...` |
| Player / driving | `unity-project/Assets/Scripts/SimpleDriveController.cs` | `game-3d/src/` |

Keep building IDs, tile coordinates (`tx, ty, tw, th`), heights, and styles aligned across the Unity JSON and the web mirror. Run the parity check after any world-data change:

```powershell
node tools/check-world-parity.mjs
```

After web-side changes, rebuild the web preview bundle:

```powershell
node game-3d/tools/build-bundle.mjs
```

## Building the Unity scene

- Unity version: `6000.7.1f1` (see `unity-project/ProjectSettings/ProjectVersion.txt`).
- Open `unity-project/` in Unity Hub / Unity Editor.
- The scene `Assets/Scenes/GandhidhamMetro.unity` is the active build scene (`EditorBuildSettings.asset`).
- Rebuild the full world from menu: **Gandhidham → Build Full World Scene** (`GandhidhamWorldBuilder`).
- The builder also auto-runs once on editor load via `[InitializeOnLoad]` (guarded by `SessionState`).

## Landmarks & verification

- `THE ELYSIAN` is a real GLB landmark (`Assets/Models/Structures/the_elysian_building.glb`, `style: "glb_elysian"`), placed near Oslo Circle/Overbridge.
- Its current placement is **approximate** (`verification: "approximate_near_oslo_bridge"`), not a verified exact real-world coordinate. Keep that marker until field/GIS verification is completed.
- GLB import: `com.unity.cloud.gltfast@6.6.0` is declared in `Packages/manifest.json` so `.glb` files (`the_elysian_building.glb`, `TharRoxx.glb`) import as real 3D models instead of opaque `DefaultImporter` files. On first Unity launch the package resolves from the Unity registry.
- For guaranteed offline import, `tools/glb-to-obj.mjs` converts a `.glb` to Unity-native `.obj` + `.mtl` (+ embedded textures):
  ```powershell
  node tools/glb-to-obj.mjs unity-project/Assets/Models/Structures/the_elysian_building.glb
  ```
  The builder loads `the_elysian_building.obj` (small, zero-dependency) and fits it to the landmark footprint; if it is missing, a grounded plinth + fallback silhouette keeps the placement visible.
- `Shree Swaminarayan Nutan Mandir` uses `Assets/Models/SwaminarayanTemple/Swaminarayan_Nutan_Mandir_Anjar_Prototype.obj` (native OBJ import).

## Updating the project (local + GitHub)

1. Make the change in `unity-project/` first (data, scripts, assets, or scene builder).
2. Mirror any relevant world/gameplay change into `game-3d/` and `map-2d/` so the web preview stays playable.
3. Run `node tools/check-world-parity.mjs` and `node game-3d/tools/build-bundle.mjs` (if web files changed).
4. Commit both Unity and mirrored web files and push to `origin` (current branch: `feat/gandhidham-realworld-reconstruction`).

```powershell
& "C:\Users\Professor\AppData\Local\Programs\Git\cmd\git.exe" add -A
& "C:\Users\Professor\AppData\Local\Programs\Git\cmd\git.exe" commit -m "feat(unity): ..."
& "C:\Users\Professor\AppData\Local\Programs\Git\cmd\git.exe" push origin feat/gandhidham-realworld-reconstruction
```

## Preserved web preview

- Entry point: root `index.html` → `game-3d/`
- Local launcher: `Play Gandhidham Metro 3D.bat`
- Three.js r147 vendor + ES modules, bundled output `game-3d/dist/main.bundle.js`
