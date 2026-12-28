using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using GandhidhamMetro;

[System.Serializable]
public class WorldBuildingData
{
    public string id;
    public string name;
    public string district;
    public float tx;
    public float ty;
    public float tw;
    public float th;
    public float height;
    public string style;
    public string roofColor;
    public string wallColor;
    public string accent;
    public float rotY;
    public string info;
}

[System.Serializable]
public class WorldDataJson
{
    public int COLS;
    public int ROWS;
    public float TILE_SIZE;
    public WorldBuildingData[] buildings;
}

[InitializeOnLoad]
public static class GandhidhamWorldBuilder
{
    private const float TILE_SCALE = 12f; // 240x135 => 2880 x 1620m Unity world
    private const string BUILD_VERSION = "v6_island_map_terrain";

    static GandhidhamWorldBuilder()
    {
        EditorApplication.delayCall += () =>
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode) return;
            if (!SessionState.GetBool("GandhidhamBuilt_" + BUILD_VERSION, false))
            {
                SessionState.SetBool("GandhidhamBuilt_" + BUILD_VERSION, true);
                BuildFullWorldScene();
            }
        };
    }

    [MenuItem("Gandhidham/Build Full World Scene")]
    public static void BuildFullWorldScene()
    {
        EnsureFolder("Assets/Materials");
        EnsureFolder("Assets/Textures");
        EnsureFolder("Assets/Models");
        EnsureFolder("Assets/Scenes");

        var jsonPath = Path.Combine(Application.dataPath, "Data/gandhidham_world.json");
        if (!File.Exists(jsonPath))
        {
            Debug.LogError("Missing Assets/Data/gandhidham_world.json");
            return;
        }
        var world = JsonUtility.FromJson<WorldDataJson>(File.ReadAllText(jsonPath));
        var scene = EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects, NewSceneMode.Single);

        // 1. Balanced Golden-Hour GTA 6 Lighting (no white blowout!)
        RenderSettings.fog = true;
        RenderSettings.fogMode = FogMode.ExponentialSquared;
        RenderSettings.fogColor = new Color(0.84f, 0.56f, 0.44f, 1f);
        RenderSettings.fogDensity = 0.00042f;
        RenderSettings.ambientMode = UnityEngine.Rendering.AmbientMode.Flat;
        RenderSettings.ambientLight = new Color(0.55f, 0.48f, 0.46f);

        var sun = Object.FindFirstObjectByType<Light>();
        if (sun != null)
        {
            sun.color = new Color(1.0f, 0.83f, 0.58f);
            sun.intensity = 1.25f;
            sun.transform.rotation = Quaternion.Euler(24f, -125f, 0f);
            sun.shadows = LightShadows.Soft;
        }

        // Procedural weathered PBR textures
        var texShop = CreateFacadeTexture("Assets/Textures/indian_shop.png", new Color(0.86f, 0.82f, 0.76f), new Color(0.18f, 0.22f, 0.28f), new Color(0.95f, 0.84f, 0.55f), true);
        var texCream = CreateFacadeTexture("Assets/Textures/indian_cream.png", new Color(0.89f, 0.84f, 0.75f), new Color(0.22f, 0.26f, 0.32f), new Color(0.95f, 0.88f, 0.62f), false);
        var texHosp = CreateFacadeTexture("Assets/Textures/hospital_glass.png", new Color(0.92f, 0.94f, 0.96f), new Color(0.18f, 0.34f, 0.44f), new Color(0.68f, 0.88f, 0.96f), false);

        var matOcean = MakeMat("OceanWater", new Color(0.05f, 0.34f, 0.48f), 0.2f, 0.35f);
        var matAsphalt = MakeMat("AsphaltRoad", new Color(0.17f, 0.19f, 0.22f), 0.88f, 0.04f);
        var matKerb = MakeMat("ConcreteKerb", new Color(0.68f, 0.67f, 0.64f), 0.9f, 0.02f);
        var matFootpath = MakeMat("BrickFootpath", new Color(0.58f, 0.36f, 0.29f), 0.92f, 0.02f);
        var matShop = MakeMat("IndianShopMat", Color.white, 0.82f, 0.04f, texShop);
        var matCream = MakeMat("IndianCreamMat", Color.white, 0.84f, 0.04f, texCream);
        var matHosp = MakeMat("HospitalMat", Color.white, 0.5f, 0.15f, texHosp);
        var matConcrete = MakeMat("ConcreteGrey", new Color(0.66f, 0.67f, 0.69f), 0.88f, 0.05f);
        var matRedCrane = MakeMat("PortCraneRed", new Color(0.76f, 0.17f, 0.12f), 0.5f, 0.5f);
        var matTerracotta = MakeMat("TerracottaShikhara", new Color(0.76f, 0.28f, 0.12f), 0.72f, 0.04f);
        var matSandstone = MakeMat("KutchSandstone", new Color(0.89f, 0.80f, 0.65f), 0.82f, 0.02f);
        var matGold = MakeMat("TempleGold", new Color(0.95f, 0.74f, 0.20f), 0.25f, 0.85f);
        var matGreen = MakeMat("ParkGreen", new Color(0.24f, 0.46f, 0.24f), 0.92f, 0f);
        var matBark = MakeMat("TreeBark", new Color(0.36f, 0.25f, 0.19f), 0.95f, 0f);
        var matSteel = MakeMat("ArchSteel", new Color(0.78f, 0.82f, 0.86f), 0.38f, 0.62f);
        var matMaroon = MakeMat("StationMaroon", new Color(0.55f, 0.14f, 0.12f), 0.65f, 0.12f);
        var matTankBlack = MakeMat("SintexBlack", new Color(0.08f, 0.09f, 0.11f), 0.45f, 0.1f);
        var matTankBlue = MakeMat("SintexBlue", new Color(0.04f, 0.42f, 0.65f), 0.45f, 0.1f);
        var matAwningBlue = MakeMat("AwningBlue", new Color(0.06f, 0.45f, 0.72f), 0.65f, 0.1f);
        var matAwningOrange = MakeMat("AwningOrange", new Color(0.82f, 0.36f, 0.12f), 0.65f, 0.1f);
        var matGlowClock = MakeMat("ClockGlow", new Color(1f, 0.96f, 0.72f), 0.2f, 0.1f);
        matGlowClock.EnableKeyword("_EMISSION");
        matGlowClock.SetColor("_EmissionColor", new Color(1f, 0.88f, 0.45f) * 1.4f);

        float worldW = world.COLS * TILE_SCALE;
        float worldD = world.ROWS * TILE_SCALE;

        // 2. Ocean + Matte Island Map Ground Plane
        var ocean = GameObject.CreatePrimitive(PrimitiveType.Plane);
        ocean.name = "ArabianSea_GulfOfKutch_Ocean";
        ocean.transform.position = new Vector3(0f, -1.2f, 0f);
        ocean.transform.localScale = new Vector3(worldW / 5f, 1f, worldD / 5f);
        ocean.GetComponent<Renderer>().sharedMaterial = matOcean;

        var ground = GameObject.CreatePrimitive(PrimitiveType.Plane);
        ground.name = "Gandhidham_Island_Ground";
        ground.transform.position = Vector3.zero;
        ground.transform.localScale = new Vector3(worldW / 10f, 1f, worldD / 10f);
        var mapTex = AssetDatabase.LoadAssetAtPath<Texture2D>("Assets/Maps/island_map.jpg");
        var matGround = MakeMat("IslandMapGround", new Color(0.95f, 0.92f, 0.88f), 0.98f, 0f, mapTex);
        ground.GetComponent<Renderer>().sharedMaterial = matGround;

        // 3. Raised 3D Tagore Road Corridor (Dual Carriageway + Median + Brick Footpaths + Double-Arm Lamps + Trees)
        var roadsRoot = new GameObject("Roads_And_Bridges");
        float tagoreLen = 108f * TILE_SCALE;
        Vector3 tagoreMid = GridToWorld(126f, 68f, world);
        MakePart(roadsRoot.transform, PrimitiveType.Cube, "TagoreRoad_Asphalt", new Vector3(tagoreMid.x, 0.08f, tagoreMid.z), new Vector3(tagoreLen, 0.16f, 28f), matAsphalt);
        MakePart(roadsRoot.transform, PrimitiveType.Cube, "TagoreRoad_Median", new Vector3(tagoreMid.x, 0.28f, tagoreMid.z), new Vector3(tagoreLen, 0.36f, 2.6f), matKerb);
        MakePart(roadsRoot.transform, PrimitiveType.Cube, "TagoreRoad_Footpath_N", new Vector3(tagoreMid.x, 0.24f, tagoreMid.z + 16.5f), new Vector3(tagoreLen, 0.32f, 5.2f), matFootpath);
        MakePart(roadsRoot.transform, PrimitiveType.Cube, "TagoreRoad_Footpath_S", new Vector3(tagoreMid.x, 0.24f, tagoreMid.z - 16.5f), new Vector3(tagoreLen, 0.32f, 5.2f), matFootpath);

        // Median neem trees & double-arm highway streetlights along Tagore Road
        for (float tc = 82f; tc <= 172f; tc += 7f)
        {
            if (Mathf.Abs(tc - 144f) < 6f) continue;
            Vector3 mp = GridToWorld(tc, 68f, world);
            var lamp = MakeDoubleArmLamp(roadsRoot.transform, mp, matSteel, matGlowClock);
            if (((int)tc) % 14 == 0) MakeNeemTree(roadsRoot.transform, mp + new Vector3(3.2f, 0.4f, 0f), matBark, matGreen);
        }

        // Oslo Circle Roundabout + Garden + Ambedkar Statue + Parabolic Clock Arch + Oslo Flyover (Overbridge)
        // Positioned at (164, 68) — well East of Chawla Chowk
        Vector3 osloPos = GridToWorld(164f, 68f, world);
        MakePart(roadsRoot.transform, PrimitiveType.Cylinder, "OsloCircle_Roundabout", osloPos + Vector3.up * 0.12f, new Vector3(44f, 0.2f, 44f), matAsphalt);
        MakePart(roadsRoot.transform, PrimitiveType.Cylinder, "OsloCircle_Garden", osloPos + Vector3.up * 0.4f, new Vector3(16f, 0.45f, 16f), matGreen);
        MakePart(roadsRoot.transform, PrimitiveType.Cylinder, "Ambedkar_Pedestal", osloPos + Vector3.up * 1.8f, new Vector3(5.2f, 1.5f, 5.2f), matConcrete);
        MakePart(roadsRoot.transform, PrimitiveType.Cylinder, "Ambedkar_Statue", osloPos + Vector3.up * 4.4f, new Vector3(1.1f, 1.4f, 1.1f), matGold);
        BuildParabolicArch(roadsRoot.transform, osloPos + new Vector3(-24f, 0f, 0f), 28f, 19f, 90f, matSteel, matGlowClock);

        // Drivable Oslo Circle Flyover (Overbridge) spanning East-West along Tagore Road
        float deckY = 9.0f, deckW = 16f, flatLen = 104f, rampLen = 84f;
        MakePart(roadsRoot.transform, PrimitiveType.Cube, "OsloFlyover_Deck", osloPos + new Vector3(0f, deckY - 0.7f, 0f), new Vector3(flatLen, 1.4f, deckW), matConcrete);
        MakePart(roadsRoot.transform, PrimitiveType.Cube, "OsloFlyover_Road", osloPos + new Vector3(0f, deckY + 0.08f, 0f), new Vector3(flatLen, 0.16f, deckW - 1.6f), matAsphalt);
        MakePart(roadsRoot.transform, PrimitiveType.Cube, "OsloFlyover_ParapetN", osloPos + new Vector3(0f, deckY + 0.6f, deckW * 0.5f - 0.35f), new Vector3(flatLen, 1.2f, 0.7f), matConcrete);
        MakePart(roadsRoot.transform, PrimitiveType.Cube, "OsloFlyover_ParapetS", osloPos + new Vector3(0f, deckY + 0.6f, -deckW * 0.5f + 0.35f), new Vector3(flatLen, 1.2f, 0.7f), matConcrete);
        foreach (float px in new[] { -46f, 46f })
        {
            MakePart(roadsRoot.transform, PrimitiveType.Cylinder, "OsloPierN_" + px, osloPos + new Vector3(px, deckY * 0.5f - 0.7f, deckW * 0.36f), new Vector3(2.4f, deckY * 0.5f, 2.4f), matConcrete);
            MakePart(roadsRoot.transform, PrimitiveType.Cylinder, "OsloPierS_" + px, osloPos + new Vector3(px, deckY * 0.5f - 0.7f, -deckW * 0.36f), new Vector3(2.4f, deckY * 0.5f, 2.4f), matConcrete);
        }
        float slopeDeg = Mathf.Atan2(deckY, rampLen) * Mathf.Rad2Deg;
        float rampHyp = Mathf.Sqrt(rampLen * rampLen + deckY * deckY);
        foreach (float side in new[] { -1f, 1f })
        {
            var ramp = MakePart(roadsRoot.transform, PrimitiveType.Cube, "OsloFlyover_Ramp_" + (side < 0 ? "W" : "E"), osloPos + new Vector3(side * (flatLen * 0.5f + rampLen * 0.5f), deckY * 0.5f - 0.5f, 0f), new Vector3(rampHyp, 1.2f, deckW), matConcrete);
            ramp.transform.localRotation = Quaternion.Euler(0f, 0f, side < 0 ? slopeDeg : -slopeDeg);
        }

        // Authentic Kutch Flora: Banyan trees (with aerial roots), Gulmohar blossoms, Neem & Thor Cactus
        var matGulmohar = MakeMat("GulmoharRed", new Color(0.90f, 0.24f, 0.14f), 0.78f, 0f);
        var matCactus = MakeMat("KutchCactus", new Color(0.24f, 0.50f, 0.27f), 0.85f, 0f);
        var floraRoot = new GameObject("Kutch_Flora");
        foreach (var bp in new[] { GridToWorld(154f, 51f, world), GridToWorld(135f, 76f, world), GridToWorld(114f, 68f, world) })
            MakeBanyanTree(floraRoot.transform, bp, matBark, matGreen);
        foreach (float gx in new[] { 122f, 130f, 152f, 160f })
            MakeGulmoharTree(floraRoot.transform, GridToWorld(gx, 62f, world), matBark, matGulmohar);
        foreach (var cp in new[] { GridToWorld(126f, 84f, world), GridToWorld(148f, 86f, world), GridToWorld(162f, 84f, world) })
            MakePart(floraRoot.transform, PrimitiveType.Cylinder, "KutchCactus_Thor", cp + Vector3.up * 1.4f, new Vector3(1.1f, 1.4f, 1.1f), matCactus);

        // Gandhidham Sector Entry Gates, NH-41 Highway Gantries & Timber Market Stacks
        var matGantry = MakeMat("HighwayGantryGreen", new Color(0.02f, 0.38f, 0.27f), 0.5f, 0.1f);
        var matTimber = MakeMat("TimberStack", new Color(0.58f, 0.38f, 0.20f), 0.88f, 0f);
        foreach (var gp in new[] { GridToWorld(178f, 54f, world), GridToWorld(152f, 68f, world), GridToWorld(124f, 68f, world) })
        {
            MakePart(roadsRoot.transform, PrimitiveType.Cylinder, "GantryP1", gp + new Vector3(0f, 5.5f, -14f), new Vector3(0.7f, 5.5f, 0.7f), matSteel);
            MakePart(roadsRoot.transform, PrimitiveType.Cylinder, "GantryP2", gp + new Vector3(0f, 5.5f, 14f), new Vector3(0.7f, 5.5f, 0.7f), matSteel);
            MakePart(roadsRoot.transform, PrimitiveType.Cube, "GantrySign", gp + new Vector3(0f, 9.8f, 0f), new Vector3(0.6f, 3.2f, 16f), matGantry);
        }
        foreach (var sp in new[] { GridToWorld(121f, 61f, world), GridToWorld(136f, 56f, world), GridToWorld(155f, 56f, world), GridToWorld(136f, 75f, world), GridToWorld(151f, 75f, world), GridToWorld(142f, 83f, world) })
        {
            MakePart(roadsRoot.transform, PrimitiveType.Cube, "SectorGate", sp + new Vector3(0f, 4.8f, 0f), new Vector3(10f, 1.6f, 0.5f), matAwningBlue);
        }
        Vector3 timPos = GridToWorld(169f, 62f, world);
        for (int s = 0; s < 4; s++)
            MakePart(floraRoot.transform, PrimitiveType.Cube, "TimberPile_" + s, timPos + new Vector3((s % 2) * 10f, 1.2f, (s / 2) * 6f), new Vector3(7.5f, 2.4f, 3.2f), matTimber);

        // Commercial sandstone shop/restaurant near Oslo Overbridge west approach (mirrors web build)
        var bridgeShop = new GameObject("OsloBridge_Sandstone_Shop");
        bridgeShop.transform.SetParent(roadsRoot.transform, false);
        bridgeShop.transform.position = GridToWorld(140f, 68f, world) + Vector3.up * 1.2f;
        bridgeShop.transform.rotation = Quaternion.Euler(0f, 180f, 0f);
        MakePart(bridgeShop.transform, PrimitiveType.Cube, "MainWalls", new Vector3(0f, 2.75f, 0f), new Vector3(6f, 5.5f, 4f), matSandstone);
        MakePart(bridgeShop.transform, PrimitiveType.Cube, "Roof", new Vector3(0f, 6.1f, 0f), new Vector3(5.4f, 1.2f, 3.6f), matSandstone);
        MakePart(bridgeShop.transform, PrimitiveType.Cylinder, "VentChimney", new Vector3(-2.2f, 6.4f, 0f), new Vector3(0.6f, 1.8f, 0.6f), matConcrete);
        MakePart(bridgeShop.transform, PrimitiveType.Cube, "ShopSign", new Vector3(0f, 6.1f, -2.06f), new Vector3(3.2f, 1.2f, 0.08f), matGold);
        MakePart(bridgeShop.transform, PrimitiveType.Cube, "FrontSteps", new Vector3(0f, 0.15f, -3f), new Vector3(8f, 0.3f, 2f), matSandstone);
        foreach (float side in new[] { -2.5f, 2.5f })
            MakePart(bridgeShop.transform, PrimitiveType.Cylinder, "PottedPlant_" + side, new Vector3(side, 0.75f, -2.3f), new Vector3(0.8f, 1.5f, 0.8f), matGreen);

        for (int a = 0; a < 6; a++)
        {
            float ang = a * Mathf.PI / 3f;
            MakeNeemTree(roadsRoot.transform, osloPos + new Vector3(Mathf.Cos(ang) * 6f, 0.6f, Mathf.Sin(ang) * 6f), matBark, matGreen);
        }

        // NH-41 / Galpadar Concrete Flyover Bridge
        Vector3 flyPos = GridToWorld(178f, 68f, world);
        MakePart(roadsRoot.transform, PrimitiveType.Cube, "NH41_Galpadar_Flyover_Deck", flyPos + Vector3.up * 9f, new Vector3(16f, 1.8f, 82f), matConcrete);
        for (int pz = -30; pz <= 30; pz += 30)
            MakePart(roadsRoot.transform, PrimitiveType.Cylinder, "Flyover_Pier_" + pz, flyPos + new Vector3(0f, 4.5f, pz), new Vector3(2.8f, 4.5f, 2.8f), matConcrete);

        // 4. Populate All 63 Detailed Real-World Landmarks
        var buildingsRoot = new GameObject("Gandhidham_Landmarks");
        var swaminarayanObj = AssetDatabase.LoadAssetAtPath<GameObject>(
            "Assets/Models/SwaminarayanTemple/Swaminarayan_Nutan_Mandir_Anjar_Prototype.obj"
        );
        // Unity has no glTF importer package in this project, so GLB assets are converted to
        // native OBJ + MTL by tools/glb-to-obj.mjs (run once when the GLB changes).
        var elysianObj = AssetDatabase.LoadAssetAtPath<GameObject>(
            "Assets/Models/Structures/the_elysian_building.obj"
        );

        int idx = 0;
        foreach (var b in world.buildings)
        {
            idx++;
            Vector3 pos = GridToWorld(b.tx + b.tw * 0.5f, b.ty + b.th * 0.5f, world);
            float w = b.tw * TILE_SCALE * 0.84f;
            float d = b.th * TILE_SCALE * 0.84f;
            float h = Mathf.Max(11f, b.height * 0.88f);

            var go = new GameObject(string.IsNullOrEmpty(b.name) ? b.id : b.name);
            go.transform.SetParent(buildingsRoot.transform);
            go.transform.position = pos;
            if (Mathf.Abs(b.rotY) > 0.001f)
                go.transform.rotation = Quaternion.Euler(0f, -b.rotY * Mathf.Rad2Deg, 0f);

            if (b.style == "glb_swaminarayan" && swaminarayanObj != null)
            {
                var inst = (GameObject)PrefabUtility.InstantiatePrefab(swaminarayanObj);
                inst.transform.SetParent(go.transform, false);
                inst.transform.localScale = Vector3.one * 1.4f;
                continue;
            }

            if (b.style == "glb_elysian")
            {
                // THE ELYSIAN is a real landmark asset (GLB). Use it when importer is available; fallback keeps placement visible.
                MakePart(go.transform, PrimitiveType.Cube, "ElysianPlinth", new Vector3(0f, 0.35f, 0f), new Vector3(w * 1.05f, 0.7f, d * 1.05f), matConcrete);
                if (elysianObj != null)
                {
                    var inst = (GameObject)PrefabUtility.InstantiatePrefab(elysianObj);
                    FitModelToFootprint(inst, w, d, Mathf.Max(22f, h * 1.3f), 0.7f);
                    inst.transform.SetParent(go.transform, false);
                }
                else
                {
                    // Fallback silhouette if glTF importer/package is unavailable in Unity project.
                    MakePart(go.transform, PrimitiveType.Cube, "ElysianTowerA", new Vector3(-w * 0.15f, 10f, 0f), new Vector3(w * 0.55f, 20f, d * 0.75f), matTankBlue);
                    MakePart(go.transform, PrimitiveType.Cube, "ElysianTowerB", new Vector3(w * 0.18f, 7.5f, 0.05f), new Vector3(w * 0.45f, 15f, d * 0.6f), matHosp);
                    MakePart(go.transform, PrimitiveType.Cube, "ElysianAccent", new Vector3(0f, 14.5f, d * 0.28f), new Vector3(w * 0.7f, 1.2f, 0.8f), matGold);
                }
                continue;
            }

            if (b.style == "clock_arch")
            {
                BuildParabolicArch(go.transform, Vector3.zero, w * 0.95f, 18f, 0f, matSteel, matGlowClock);
                continue;
            }

            if (b.style == "temple")
            {
                MakePart(go.transform, PrimitiveType.Cube, "Plinth", new Vector3(0f, 1.2f, 0f), new Vector3(w, 2.4f, d), matSandstone);
                MakePart(go.transform, PrimitiveType.Cube, "Mandapa", new Vector3(0f, 6.2f, 0f), new Vector3(w * 0.72f, 8f, d * 0.72f), matSandstone);
                MakePart(go.transform, PrimitiveType.Cylinder, "MainShikhara", new Vector3(0f, 14f, 0f), new Vector3(w * 0.36f, 5.5f, d * 0.36f), matTerracotta);
                MakePart(go.transform, PrimitiveType.Sphere, "Kalash", new Vector3(0f, 19.8f, 0f), new Vector3(2.2f, 2.8f, 2.2f), matGold);
                continue;
            }

            if (b.style == "samadhi")
            {
                MakePart(go.transform, PrimitiveType.Cube, "Lawn", new Vector3(0f, 0.4f, 0f), new Vector3(w, 0.8f, d), matGreen);
                MakePart(go.transform, PrimitiveType.Cube, "Courtyard", new Vector3(0f, 1.2f, 0f), new Vector3(w * 0.72f, 1.0f, d * 0.72f), matSandstone);
                MakePart(go.transform, PrimitiveType.Cube, "MarblePedestal", new Vector3(0f, 3.0f, 0f), new Vector3(5.5f, 2.6f, 5.5f), matHosp);
                MakePart(go.transform, PrimitiveType.Cylinder, "MemorialFlame", new Vector3(0f, 5.2f, 0f), new Vector3(1.1f, 1.2f, 1.1f), matGlowClock);
                continue;
            }

            if (b.style == "port_crane")
            {
                MakePart(go.transform, PrimitiveType.Cube, "LegL", new Vector3(-w * 0.3f, h * 0.9f, 0f), new Vector3(1.8f, h * 1.8f, 1.8f), matRedCrane);
                MakePart(go.transform, PrimitiveType.Cube, "LegR", new Vector3(w * 0.3f, h * 0.9f, 0f), new Vector3(1.8f, h * 1.8f, 1.8f), matRedCrane);
                MakePart(go.transform, PrimitiveType.Cube, "Boom", new Vector3(0f, h * 1.75f, 4f), new Vector3(2.6f, 2.2f, d * 2.2f), matRedCrane);
                MakePart(go.transform, PrimitiveType.Cube, "Container1", new Vector3(-6f, 2.2f, 2f), new Vector3(9f, 4.4f, 4f), matAwningBlue);
                MakePart(go.transform, PrimitiveType.Cube, "Container2", new Vector3(6f, 2.2f, 2f), new Vector3(9f, 4.4f, 4f), matAwningOrange);
                continue;
            }

            if (b.style == "cinema")
            {
                MakePart(go.transform, PrimitiveType.Cube, "TheaterBody", new Vector3(0f, h * 0.5f, 0f), new Vector3(w, h, d), matCream);
                MakePart(go.transform, PrimitiveType.Cylinder, "CurvedBay", new Vector3(-w * 0.2f, h * 0.48f, d * 0.2f), new Vector3(w * 0.45f, h * 0.48f, w * 0.45f), matCream);
                MakePart(go.transform, PrimitiveType.Cube, "Marquee", new Vector3(0f, 4.5f, d * 0.58f), new Vector3(w * 0.8f, 1.1f, 4.2f), matMaroon);
                MakePart(go.transform, PrimitiveType.Cube, "RoofSign", new Vector3(0f, h + 2.4f, d * 0.2f), new Vector3(w * 0.55f, 3.0f, 0.7f), matGlowClock);
                AddRooftopDetails(go.transform, w, h, d, matConcrete, matTankBlack, matTankBlue);
                continue;
            }

            if (b.style == "station")
            {
                MakePart(go.transform, PrimitiveType.Cube, "StationMain", new Vector3(0f, h * 0.35f, 0f), new Vector3(w, h * 0.7f, d * 0.65f), matCream);
                MakePart(go.transform, PrimitiveType.Cube, "Portico", new Vector3(0f, 5.4f, d * 0.42f), new Vector3(w * 0.5f, 1.0f, 5.2f), matConcrete);
                MakePart(go.transform, PrimitiveType.Cube, "Signboard", new Vector3(0f, h * 0.7f + 1.5f, d * 0.25f), new Vector3(w * 0.55f, 2.2f, 0.6f), matMaroon);
                MakePart(go.transform, PrimitiveType.Cylinder, "PlatformShed", new Vector3(0f, 5.2f, -d * 0.52f), new Vector3(w * 0.95f, 2.2f, d * 0.5f), matMaroon);
                continue;
            }

            // Default multi-part weathered Indian commercial/civic/apartment building
            var bMat = b.style == "indian_market" ? matShop : (b.style == "hospital" ? matHosp : (b.style == "industrial" ? matConcrete : matCream));
            MakePart(go.transform, PrimitiveType.Cube, "MainBody", new Vector3(0f, h * 0.5f, 0f), new Vector3(w, h, d), bMat);
            if (b.style == "indian_market")
            {
                var awnMat = (idx % 2 == 0) ? matAwningBlue : matAwningOrange;
                var awn = MakePart(go.transform, PrimitiveType.Cube, "ShopAwning", new Vector3(0f, 4.1f, d * 0.5f + 1.4f), new Vector3(w * 0.94f, 0.3f, 3.0f), awnMat);
                awn.transform.localRotation = Quaternion.Euler(16f, 0f, 0f);
                var awnB = MakePart(go.transform, PrimitiveType.Cube, "ShopAwningBack", new Vector3(0f, 4.1f, -d * 0.5f - 1.4f), new Vector3(w * 0.94f, 0.3f, 3.0f), awnMat);
                awnB.transform.localRotation = Quaternion.Euler(-16f, 0f, 0f);
            }
            AddRooftopDetails(go.transform, w, h, d, matConcrete, matTankBlack, matTankBlue);
        }

        // 5. Real Unity Terrain (Erosion-modulated Kutch fields, flat urban/road corridors)
        BuildKutchTerrain(world);

        // 6. THE ELYSIAN Landmark (Sector 8, Plot 115 — 23.06583749 N, 70.13266904 E)
        PlaceTheElysianLandmark();

        // 7. Spawn Player in Red Mahindra Thar ROXX + Park Hero Splendor+ + Wire GPS HUD & Chunk Streamer
        var splendorPrefab = BuildSplendorPrefab();
        var parkedBike = (GameObject)PrefabUtility.InstantiatePrefab(splendorPrefab);
        parkedBike.name = "Hero_SplendorPlus_Parked";
        parkedBike.transform.position = GridToWorld(132f, 68f, world) + Vector3.up * 0.16f;
        parkedBike.transform.rotation = Quaternion.Euler(0f, 90f, 0f);

        var playerThar = SpawnRedTharRoxx(GridToWorld(136f, 68f, world) + Vector3.up * 0.15f);
        var driveCtrl = playerThar.AddComponent<TharRoxxVehicleController>();

        var footAvatar = GameObject.CreatePrimitive(PrimitiveType.Capsule);
        footAvatar.name = "Player_FootAvatar";
        footAvatar.transform.position = playerThar.transform.position - playerThar.transform.right * 2.6f + Vector3.up * 1.0f;
        footAvatar.SetActive(false);
        driveCtrl.driverFootAvatar = footAvatar.transform;

        var navHud = playerThar.AddComponent<CityNavigationHUD>();
        navHud.playerController = driveCtrl;

        var streamer = playerThar.AddComponent<WorldChunkStreamer>();
        streamer.player = playerThar.transform;
        BuildSpatialChunksForBuildings(streamer);

        var cam = Camera.main;
        if (cam != null)
        {
            cam.transform.position = playerThar.transform.position + new Vector3(-10.5f, 3.2f, 0f);
            cam.transform.LookAt(playerThar.transform.position + new Vector3(10f, 2.0f, 0f));
            cam.farClipPlane = 4500f;
        }

        string scenePath = "Assets/Scenes/GandhidhamMetro.unity";
        EditorSceneManager.SaveScene(scene, scenePath);
        EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(scenePath, true) };
        AssetDatabase.SaveAssets();
        Debug.Log("Gandhidham Metro 3D v5 (Real-World Reconstruction + Terrain + THE ELYSIAN + Red Thar ROXX) built with " + world.buildings.Length + " landmarks!");
    }

    private static void BuildKutchTerrain(WorldDataJson world)
    {
        float w = world.COLS * TILE_SCALE;
        float d = world.ROWS * TILE_SCALE;
        int res = 129;
        var td = new TerrainData
        {
            heightmapResolution = res,
            size = new Vector3(w, 28f, d)
        };
        float[,] heights = new float[res, res];
        for (int z = 0; z < res; z++)
        {
            for (int x = 0; x < res; x++)
            {
                float nx = (x / (float)(res - 1)) * 6.5f;
                float nz = (z / (float)(res - 1)) * 4.2f;
                // Keep central Gandhidham / Tagore Road / Adipur corridor flat for clean driving
                float distToTagore = Mathf.Abs((z / (float)(res - 1)) - 0.50f);
                if (distToTagore < 0.16f)
                {
                    heights[z, x] = 0.0f;
                    continue;
                }
                float warpX = Mathf.PerlinNoise(nx + 3.1f, nz + 1.7f) * 1.4f;
                float warpZ = Mathf.PerlinNoise(nx + 7.4f, nz + 5.2f) * 1.4f;
                float ridge = 1f - Mathf.Abs(Mathf.PerlinNoise(nx + warpX, nz + warpZ) * 2f - 1f);
                float blend = Mathf.Clamp01((distToTagore - 0.16f) * 4f);
                heights[z, x] = (ridge * ridge * 0.22f) * blend;
            }
        }
        td.SetHeights(0, 0, heights);

        // Apply designed island_map.jpg across the entire 2880m x 1620m Unity Terrain
        string mapAssetPath = "Assets/Maps/island_map.jpg";
        var ti = AssetImporter.GetAtPath(mapAssetPath) as TextureImporter;
        if (ti != null)
        {
            ti.maxTextureSize = 4096;
            ti.wrapMode = TextureWrapMode.Clamp;
            ti.SaveAndReimport();
        }
        var mapTex = AssetDatabase.LoadAssetAtPath<Texture2D>(mapAssetPath);
        if (mapTex != null)
        {
            string layerPath = "Assets/Maps/GandhidhamMapLayer.terrainlayer";
            var layer = AssetDatabase.LoadAssetAtPath<TerrainLayer>(layerPath) ?? new TerrainLayer();
            layer.diffuseTexture = mapTex;
            layer.tileSize = new Vector2(w, d);
            layer.tileOffset = Vector2.zero;
            if (string.IsNullOrEmpty(AssetDatabase.GetAssetPath(layer)))
                AssetDatabase.CreateAsset(layer, layerPath);
            td.terrainLayers = new[] { layer };
        }

        AssetDatabase.CreateAsset(td, "Assets/Maps/GandhidhamTerrain.asset");
        var tGo = Terrain.CreateTerrainGameObject(td);
        tGo.name = "Gandhidham_Kutch_Terrain";
        tGo.transform.position = new Vector3(-w * 0.5f, -0.05f, -d * 0.5f);
    }

    private static void PlaceTheElysianLandmark()
    {
        var elysianAsset = AssetDatabase.LoadAssetAtPath<GameObject>("Assets/Models/Structures/the_elysian_building.glb")
                           ?? AssetDatabase.LoadAssetAtPath<GameObject>("Assets/Models/Structures/the_elysian_building.obj");
        // Map Sector 8 / Plot 115 near Oslo Circle using GeoProjection centered to GridToWorld origin
        Vector3 worldPos = GeoProjection.LatLonToUnity(23.06583749, 70.13266904, 0f) - new Vector3(120f * TILE_SCALE, 0f, 67.5f * TILE_SCALE);

        var root = new GameObject("Landmark_THE_ELYSIAN_Sector8");
        root.transform.position = worldPos;
        if (elysianAsset != null)
        {
            var inst = (GameObject)PrefabUtility.InstantiatePrefab(elysianAsset);
            inst.transform.SetParent(root.transform, false);
            inst.transform.localRotation = Quaternion.Euler(-90f, 0f, 0f);
            FitModelToFootprint(inst, 40f, 28f, 20f, 0.2f);
        }
        else
        {
            var glass = MakeMat("ElysianBlueGlass", new Color(0.24f, 0.52f, 0.78f), 0.12f, 0.75f);
            var band = MakeMat("ElysianBeigeBand", new Color(0.85f, 0.78f, 0.62f), 0.65f, 0.05f);
            MakePart(root.transform, PrimitiveType.Cube, "MainMass", new Vector3(0f, 9f, 0f), new Vector3(38f, 18f, 22f), glass);
            MakePart(root.transform, PrimitiveType.Cube, "RoofBand", new Vector3(0f, 18.2f, 0f), new Vector3(38.6f, 0.8f, 22.6f), band);
        }
        var col = root.AddComponent<BoxCollider>();
        col.center = new Vector3(0f, 9f, 0f);
        col.size = new Vector3(38f, 18f, 22f);
    }

    private static GameObject SpawnRedTharRoxx(Vector3 pos)
    {
        var thar = new GameObject("Red_Thar_ROXX_Player");
        thar.transform.position = pos;
        thar.transform.rotation = Quaternion.Euler(0f, 90f, 0f);

        var glb = AssetDatabase.LoadAssetAtPath<GameObject>("Assets/Models/Vehicles/TharRoxx.glb");
        if (glb != null)
        {
            var model = (GameObject)PrefabUtility.InstantiatePrefab(glb);
            model.transform.SetParent(thar.transform, false);
            FitModelToFootprint(model, 2.1f, 4.5f, 2.0f, 0.05f);
        }
        else
        {
            var red = MakeMat("TharRoxxTangoRed", new Color(0.78f, 0.06f, 0.18f), 0.16f, 0.75f);
            var trim = MakeMat("TharRoxxBlackTrim", new Color(0.08f, 0.09f, 0.11f), 0.72f, 0.15f);
            MakePart(thar.transform, PrimitiveType.Cube, "Body", new Vector3(0f, 0.95f, 0f), new Vector3(1.92f, 0.92f, 4.42f), red);
            MakePart(thar.transform, PrimitiveType.Cube, "Hardtop", new Vector3(0f, 1.82f, -0.45f), new Vector3(1.84f, 0.86f, 2.86f), trim);
            MakePart(thar.transform, PrimitiveType.Cylinder, "SpareWheel", new Vector3(0f, 1.24f, -2.32f), new Vector3(0.95f, 0.14f, 0.95f), trim).transform.localRotation = Quaternion.Euler(90f, 0f, 0f);
        }
        var box = thar.AddComponent<BoxCollider>();
        box.center = new Vector3(0f, 1.0f, 0f);
        box.size = new Vector3(2.0f, 1.8f, 4.5f);
        return thar;
    }

    private static void BuildSpatialChunksForBuildings(WorldChunkStreamer streamer)
    {
        var chunkMap = new Dictionary<Vector2Int, Transform>();
        var allRoots = Object.FindObjectsByType<Transform>(FindObjectsSortMode.None);
        foreach (var tr in allRoots)
        {
            if (tr.parent != null || tr.name.StartsWith("Main Camera") || tr.name.StartsWith("Directional") ||
                tr.name.StartsWith("Red_Thar") || tr.name.StartsWith("Gandhidham_Kutch") || tr.name.StartsWith("Player_"))
                continue;
            int cx = Mathf.FloorToInt(tr.position.x / 240f);
            int cz = Mathf.FloorToInt(tr.position.z / 240f);
            var key = new Vector2Int(cx, cz);
            if (!chunkMap.TryGetValue(key, out Transform chunk))
            {
                var cGo = new GameObject($"WorldChunk_{cx}_{cz}");
                cGo.transform.position = new Vector3((cx + 0.5f) * 240f, 0f, (cz + 0.5f) * 240f);
                chunk = cGo.transform;
                chunkMap[key] = chunk;
                streamer.RegisterChunk(chunk);
            }
            tr.SetParent(chunk, true);
        }
    }

    // Fits an imported model (OBJ/glTF) into a building footprint while preserving proportions.
    // Call before parenting so localToWorldMatrix is relative to the model root.
    private static void FitModelToFootprint(GameObject model, float maxWidth, float maxDepth, float targetHeight, float baseY)
    {
        var b = new Bounds(Vector3.zero, Vector3.zero);
        bool hasBounds = false;
        foreach (var mf in model.GetComponentsInChildren<MeshFilter>())
        {
            if (mf.sharedMesh == null) continue;
            var mb = mf.sharedMesh.bounds;
            var m = mf.transform.localToWorldMatrix;
            foreach (float x in new[] { mb.min.x, mb.max.x })
                foreach (float y in new[] { mb.min.y, mb.max.y })
                    foreach (float z in new[] { mb.min.z, mb.max.z })
                    {
                        var p = m.MultiplyPoint3x4(new Vector3(x, y, z));
                        if (!hasBounds) { b = new Bounds(p, Vector3.zero); hasBounds = true; }
                        else b.Encapsulate(p);
                    }
        }
        if (!hasBounds) return;
        float s = Mathf.Min(
            maxWidth / Mathf.Max(0.001f, b.size.x),
            maxDepth / Mathf.Max(0.001f, b.size.z),
            targetHeight / Mathf.Max(0.001f, b.size.y)
        );
        model.transform.localScale = Vector3.one * s;
        model.transform.localPosition = new Vector3(-b.center.x * s, baseY - b.min.y * s, -b.center.z * s);
    }

    private static void AddRooftopDetails(Transform parent, float w, float h, float d, Material conc, Material tankBlk, Material tankBlu)
    {
        MakePart(parent, PrimitiveType.Cube, "ParapetF", new Vector3(0f, h + 0.7f, d * 0.5f), new Vector3(w + 0.4f, 1.4f, 0.6f), conc);
        MakePart(parent, PrimitiveType.Cube, "ParapetB", new Vector3(0f, h + 0.7f, -d * 0.5f), new Vector3(w + 0.4f, 1.4f, 0.6f), conc);
        MakePart(parent, PrimitiveType.Cube, "Mumty", new Vector3(-w * 0.25f, h + 1.8f, -d * 0.2f), new Vector3(w * 0.26f, 3.6f, d * 0.26f), conc);
        MakePart(parent, PrimitiveType.Cylinder, "SintexBlack", new Vector3(w * 0.24f, h + 1.3f, -d * 0.2f), new Vector3(2.4f, 1.3f, 2.4f), tankBlk);
        MakePart(parent, PrimitiveType.Cylinder, "SintexBlue", new Vector3(w * 0.08f, h + 1.1f, -d * 0.2f), new Vector3(2.1f, 1.1f, 2.1f), tankBlu);
    }

    private static void BuildParabolicArch(Transform parent, Vector3 origin, float span, float height, float rotY, Material steel, Material clockMat)
    {
        var archRoot = new GameObject("Parabolic_Clock_Arch");
        archRoot.transform.SetParent(parent, false);
        archRoot.transform.localPosition = origin;
        archRoot.transform.localRotation = Quaternion.Euler(0f, rotY, 0f);

        int segs = 16;
        for (int i = 0; i < segs; i++)
        {
            float t0 = (i / (float)segs) * 2f - 1f;
            float t1 = ((i + 1) / (float)segs) * 2f - 1f;
            Vector3 p0 = new Vector3(t0 * span * 0.5f, height * (1f - t0 * t0), 0f);
            Vector3 p1 = new Vector3(t1 * span * 0.5f, height * (1f - t1 * t1), 0f);
            Vector3 mid = (p0 + p1) * 0.5f;
            float len = Vector3.Distance(p0, p1);
            var seg = MakePart(archRoot.transform, PrimitiveType.Cube, "ArchSeg_" + i, mid, new Vector3(len * 1.12f, 1.4f, 1.6f), steel);
            seg.transform.localRotation = Quaternion.FromToRotation(Vector3.right, (p1 - p0).normalized);
        }
        var clock = MakePart(archRoot.transform, PrimitiveType.Cylinder, "ApexClock", new Vector3(0f, height - 3.6f, 0f), new Vector3(4.2f, 0.8f, 4.2f), clockMat);
        clock.transform.localRotation = Quaternion.Euler(90f, 0f, 0f);
    }

    private static GameObject MakeDoubleArmLamp(Transform parent, Vector3 pos, Material poleMat, Material bulbMat)
    {
        var g = new GameObject("MedianLamp");
        g.transform.SetParent(parent, false);
        g.transform.position = pos;
        MakePart(g.transform, PrimitiveType.Cylinder, "Pole", new Vector3(0f, 5.2f, 0f), new Vector3(0.32f, 5.2f, 0.32f), poleMat);
        MakePart(g.transform, PrimitiveType.Cube, "CrossArm", new Vector3(0f, 10.2f, 0f), new Vector3(0.22f, 0.22f, 4.6f), poleMat);
        MakePart(g.transform, PrimitiveType.Cube, "BulbL", new Vector3(0f, 10.1f, -2.2f), new Vector3(0.6f, 0.22f, 0.9f), bulbMat);
        MakePart(g.transform, PrimitiveType.Cube, "BulbR", new Vector3(0f, 10.1f, 2.2f), new Vector3(0.6f, 0.22f, 0.9f), bulbMat);
        return g;
    }

    private static void MakeNeemTree(Transform parent, Vector3 pos, Material bark, Material leaves)
    {
        var t = new GameObject("NeemTree");
        t.transform.SetParent(parent, false);
        t.transform.position = pos;
        MakePart(t.transform, PrimitiveType.Cylinder, "Trunk", new Vector3(0f, 2.1f, 0f), new Vector3(0.65f, 2.1f, 0.65f), bark);
        MakePart(t.transform, PrimitiveType.Sphere, "Crown1", new Vector3(0f, 5.0f, 0f), new Vector3(4.8f, 3.8f, 4.8f), leaves);
        MakePart(t.transform, PrimitiveType.Sphere, "Crown2", new Vector3(1.5f, 4.4f, 0.9f), new Vector3(3.4f, 2.8f, 3.4f), leaves);
    }

    private static void MakeBanyanTree(Transform parent, Vector3 pos, Material bark, Material leaves)
    {
        var t = new GameObject("BanyanTree");
        t.transform.SetParent(parent, false);
        t.transform.position = pos;
        MakePart(t.transform, PrimitiveType.Cylinder, "Trunk", new Vector3(0f, 3.0f, 0f), new Vector3(1.6f, 3.0f, 1.6f), bark);
        MakePart(t.transform, PrimitiveType.Sphere, "Canopy", new Vector3(0f, 7.2f, 0f), new Vector3(11.5f, 5.2f, 11.5f), leaves);
        for (int i = 0; i < 6; i++)
        {
            float a = i * Mathf.PI / 3f;
            MakePart(t.transform, PrimitiveType.Cylinder, "AerialRoot_" + i, new Vector3(Mathf.Cos(a) * 4.2f, 3.0f, Mathf.Sin(a) * 4.2f), new Vector3(0.32f, 3.0f, 0.32f), bark);
        }
    }

    private static void MakeGulmoharTree(Transform parent, Vector3 pos, Material bark, Material blossoms)
    {
        var t = new GameObject("GulmoharTree");
        t.transform.SetParent(parent, false);
        t.transform.position = pos;
        MakePart(t.transform, PrimitiveType.Cylinder, "Trunk", new Vector3(0f, 2.1f, 0f), new Vector3(0.55f, 2.1f, 0.55f), bark);
        MakePart(t.transform, PrimitiveType.Sphere, "BlossomCrown", new Vector3(0f, 5.2f, 0f), new Vector3(6.8f, 2.8f, 6.8f), blossoms);
    }

    private static GameObject BuildSplendorPrefab()
    {
        var black = MakeMat("SplendorBlack", new Color(0.06f, 0.07f, 0.09f), 0.18f, 0.72f);
        var red = MakeMat("SplendorRed", new Color(0.84f, 0.10f, 0.10f), 0.2f, 0.6f);
        var silver = MakeMat("SplendorSilver", new Color(0.75f, 0.78f, 0.82f), 0.25f, 0.85f);
        var chrome = MakeMat("SplendorChrome", new Color(0.90f, 0.92f, 0.94f), 0.12f, 0.95f);
        var tire = MakeMat("SplendorTire", new Color(0.07f, 0.07f, 0.08f), 0.9f, 0.04f);
        var seat = MakeMat("SplendorSeat", new Color(0.12f, 0.11f, 0.12f), 0.78f, 0.05f);
        var head = MakeMat("SplendorHeadlamp", new Color(1f, 0.97f, 0.8f), 0.1f, 0.1f);
        head.EnableKeyword("_EMISSION");
        head.SetColor("_EmissionColor", new Color(1f, 0.92f, 0.6f) * 1.8f);
        var tail = MakeMat("SplendorTaillamp", new Color(0.9f, 0.12f, 0.1f), 0.2f, 0.1f);
        tail.EnableKeyword("_EMISSION");
        tail.SetColor("_EmissionColor", new Color(1f, 0.15f, 0.1f) * 1.5f);

        var bike = new GameObject("SplendorPlus");
        MakePart(bike.transform, PrimitiveType.Cube, "EngineBlock", new Vector3(0f, 0.56f, 0.08f), new Vector3(0.38f, 0.38f, 0.52f), silver);
        MakePart(bike.transform, PrimitiveType.Cube, "FuelTank", new Vector3(0f, 1.02f, 0.22f), new Vector3(0.42f, 0.28f, 0.66f), black);
        MakePart(bike.transform, PrimitiveType.Cube, "TankStripe", new Vector3(0f, 1.04f, 0.22f), new Vector3(0.44f, 0.09f, 0.56f), red);
        MakePart(bike.transform, PrimitiveType.Cube, "Seat", new Vector3(0f, 0.94f, -0.38f), new Vector3(0.36f, 0.15f, 0.78f), seat);
        MakePart(bike.transform, PrimitiveType.Cube, "TailPanel", new Vector3(0f, 0.88f, -0.82f), new Vector3(0.30f, 0.16f, 0.26f), black);
        MakePart(bike.transform, PrimitiveType.Cube, "Taillight", new Vector3(0f, 0.90f, -0.96f), new Vector3(0.22f, 0.10f, 0.06f), tail);
        MakePart(bike.transform, PrimitiveType.Cube, "GrabRail", new Vector3(0f, 1.06f, -0.82f), new Vector3(0.34f, 0.05f, 0.22f), chrome);
        MakePart(bike.transform, PrimitiveType.Cube, "HeadlightCowl", new Vector3(0f, 1.18f, 0.68f), new Vector3(0.34f, 0.26f, 0.24f), black);
        MakePart(bike.transform, PrimitiveType.Cube, "Headlamp", new Vector3(0f, 1.18f, 0.81f), new Vector3(0.26f, 0.14f, 0.04f), head);
        MakePart(bike.transform, PrimitiveType.Cylinder, "Handlebar", new Vector3(0f, 1.32f, 0.58f), new Vector3(0.05f, 0.42f, 0.05f), chrome).transform.localRotation = Quaternion.Euler(0f, 0f, 90f);
        MakePart(bike.transform, PrimitiveType.Cylinder, "Exhaust", new Vector3(0.25f, 0.46f, -0.36f), new Vector3(0.09f, 0.58f, 0.09f), chrome).transform.localRotation = Quaternion.Euler(86f, 0f, 0f);
        foreach (float fx in new[] { -0.13f, 0.13f })
            MakePart(bike.transform, PrimitiveType.Cylinder, "Fork_" + fx, new Vector3(fx, 0.78f, 0.68f), new Vector3(0.06f, 0.36f, 0.06f), chrome).transform.localRotation = Quaternion.Euler(-16f, 0f, 0f);
        foreach (float wz in new[] { -0.76f, 0.76f })
        {
            MakePart(bike.transform, PrimitiveType.Cylinder, "Tire_" + wz, new Vector3(0f, 0.44f, wz), new Vector3(0.84f, 0.11f, 0.84f), tire).transform.localRotation = Quaternion.Euler(0f, 0f, 90f);
            MakePart(bike.transform, PrimitiveType.Cylinder, "Rim_" + wz, new Vector3(0f, 0.44f, wz), new Vector3(0.56f, 0.13f, 0.56f), silver).transform.localRotation = Quaternion.Euler(0f, 0f, 90f);
        }

        string prefabPath = "Assets/Models/SplendorPlus.prefab";
        var prefab = PrefabUtility.SaveAsPrefabAsset(bike, prefabPath);
        Object.DestroyImmediate(bike);
        return prefab;
    }

    private static GameObject MakePart(Transform parent, PrimitiveType type, string name, Vector3 pos, Vector3 scale, Material mat)
    {
        var go = GameObject.CreatePrimitive(type);
        go.name = name;
        go.transform.SetParent(parent, false);
        go.transform.localPosition = pos;
        go.transform.localScale = scale;
        go.GetComponent<Renderer>().sharedMaterial = mat;
        return go;
    }

    private static Texture2D CreateFacadeTexture(string assetPath, Color baseCol, Color winDark, Color winGlow, bool hasShutters)
    {
        var existing = AssetDatabase.LoadAssetAtPath<Texture2D>(assetPath);
        if (existing != null) return existing;
        int S = 256;
        var tex = new Texture2D(S, S, TextureFormat.RGBA32, true);
        for (int y = 0; y < S; y++)
            for (int x = 0; x < S; x++)
            {
                float n = Mathf.PerlinNoise(x * 0.08f, y * 0.08f) * 0.12f - 0.06f;
                tex.SetPixel(x, y, new Color(baseCol.r + n, baseCol.g + n, baseCol.b + n, 1f));
            }
        // Windows (upper rows)
        for (int r = 0; r < 2; r++)
            for (int c = 0; c < 4; c++)
            {
                int wx = c * 64 + 12;
                int wy = (hasShutters ? 104 : 40) + r * 68;
                Color wc = ((r + c) % 2 == 0) ? winGlow : winDark;
                for (int yy = wy; yy < wy + 44; yy++)
                    for (int xx = wx; xx < wx + 40; xx++)
                        tex.SetPixel(xx, yy, wc);
            }
        // Ribbed shop rolling shutters (bottom)
        if (hasShutters)
            for (int c = 0; c < 4; c++)
            {
                int sx = c * 64 + 8;
                for (int yy = 4; yy < 84; yy++)
                    for (int xx = sx; xx < sx + 48; xx++)
                        tex.SetPixel(xx, yy, (yy % 6 < 2) ? new Color(0.28f, 0.31f, 0.36f) : new Color(0.42f, 0.45f, 0.50f));
            }
        tex.Apply();
        File.WriteAllBytes(assetPath, tex.EncodeToPNG());
        AssetDatabase.ImportAsset(assetPath);
        return AssetDatabase.LoadAssetAtPath<Texture2D>(assetPath);
    }

    private static Vector3 GridToWorld(float tx, float ty, WorldDataJson w)
    {
        float x = (tx - w.COLS * 0.5f) * TILE_SCALE;
        float z = (w.ROWS * 0.5f - ty) * TILE_SCALE;
        return new Vector3(x, 0f, z);
    }

    private static Material MakeMat(string name, Color col, float roughness, float metallic, Texture2D mainTex = null)
    {
        string path = "Assets/Materials/" + name + ".mat";
        var mat = AssetDatabase.LoadAssetAtPath<Material>(path);
        if (mat == null)
        {
            var shader = Shader.Find("Universal Render Pipeline/Lit") ?? Shader.Find("Standard");
            mat = new Material(shader);
            AssetDatabase.CreateAsset(mat, path);
        }
        mat.color = col;
        if (mainTex != null) mat.mainTexture = mainTex;
        if (mat.HasProperty("_Metallic")) mat.SetFloat("_Metallic", metallic);
        if (mat.HasProperty("_Glossiness")) mat.SetFloat("_Glossiness", 1f - roughness);
        if (mat.HasProperty("_Smoothness")) mat.SetFloat("_Smoothness", 1f - roughness);
        return mat;
    }

    private static void EnsureFolder(string path)
    {
        if (!AssetDatabase.IsValidFolder(path))
        {
            string parent = Path.GetDirectoryName(path).Replace("\\", "/");
            string name = Path.GetFileName(path);
            AssetDatabase.CreateFolder(parent, name);
        }
    }
}
