// Rebuilds the OSM/Street-View-grounded Chawla Chowk reconstruction from
// Assets/Data/chawla_chowk.json (81 assets) in Unity, matching game-3d/chawla-chowk.js.
// Coordinate mapping: 1 game unit = 0.75 m; web (x,z) origin is NW corner of the
// 240x135 tilemap, Unity origin is its centre, so:
//   unityX = gameX * 0.75 - 1440, unityZ = gameZ * 0.75 - 810
//   unityX = 218.82 + east_m,     unityZ = 9.35 - north_m
using System.IO;
using UnityEditor;
using UnityEngine;

[System.Serializable]
public class ChawlaGamePos
{
    public float x;
    public float z;
    public float units_per_m;
}

[System.Serializable]
public class ChawlaAssetData
{
    public string id;
    public string type;
    public string name;
    public float local_x_cm;
    public float local_y_cm;
    public float local_z_cm;
    public float rotation_z;
    public float width_m;
    public float depth_m;
    public float height_m;
    public ChawlaGamePos game;
}

[System.Serializable]
public class ChawlaManifest
{
    public ChawlaAssetData[] assets;
}

public static class GandhidhamChawlaChowkBuilder
{
    private const float GAME_UNIT_M = 0.75f;
    private const float ORIGIN_X = 1440f; // COLS(240)*12/2
    private const float ORIGIN_Z = 810f;  // ROWS(135)*12/2

    // Entry point called by GandhidhamWorldBuilder.
    public static GameObject Build(Transform parent, Material asphalt, Material concrete,
        Material footpath, Material sandstone, Material cream, Material glass,
        Material steel, Material gold, Material green, Material awningBlue, Material awningOrange)
    {
        var path = Path.Combine(Application.dataPath, "Data/chawla_chowk.json");
        if (!File.Exists(path))
        {
            Debug.LogWarning("Chawla Chowk manifest missing: " + path);
            return null;
        }
        var manifest = JsonUtility.FromJson<ChawlaManifest>(File.ReadAllText(path));
        var root = new GameObject("Chawla_Chowk_Reconstruction");
        root.transform.SetParent(parent, false);

        foreach (var a in manifest.assets)
        {
            if (a.type == "reference_building" || a.type == "reference_poi") continue;
            Vector3 p = AssetPosition(a);
            float h = a.height_m > 0f ? a.height_m : 0.2f;
            float w = a.width_m > 0f ? a.width_m : 1f;
            float d = a.depth_m > 0f ? a.depth_m : 1f;
            float yaw = -a.rotation_z;

            switch (a.type)
            {
                case "commercial_building":
                    BuildCommercial(root.transform, a, p, w, d, h, yaw, concrete, sandstone, cream, glass, awningBlue, awningOrange, gold);
                    break;
                case "municipal_arch":
                    BuildMunicipalArch(root.transform, a, p, concrete, steel, gold, cream);
                    break;
                case "roundabout":
                    Part(root.transform, PrimitiveType.Cylinder, a.id, p + Vector3.up * 0.12f, new Vector3(w, 0.24f, d), asphalt);
                    Part(root.transform, PrimitiveType.Cylinder, a.id + "_Island", p + Vector3.up * 0.28f, new Vector3(w * 0.46f, 0.56f, d * 0.46f), green);
                    break;
                case "flyover_deck":
                    BuildFlyoverDeck(root.transform, a, p, w, d, h, concrete, asphalt, steel);
                    break;
                case "flyover_ramps":
                    Part(root.transform, PrimitiveType.Cube, a.id, p + Vector3.up * (h * 0.45f), new Vector3(w, 0.8f, d), concrete);
                    break;
                case "road_carriageway":
                case "road_side_street":
                case "road_markings":
                case "raised_median":
                case "footpath":
                case "forecourt_plaza":
                {
                    var mat = (a.type == "footpath" || a.type == "forecourt_plaza") ? footpath
                        : (a.type == "raised_median" ? concrete : asphalt);
                    var obj = Part(root.transform, PrimitiveType.Cube, a.id, p + Vector3.up * 0.06f,
                        new Vector3(w, a.type == "raised_median" ? h : 0.14f, d), mat);
                    obj.transform.localRotation = Quaternion.Euler(0f, yaw, 0f);
                    break;
                }
                case "streetlight":
                case "traffic_signal":
                case "utility_pole":
                    Part(root.transform, PrimitiveType.Cylinder, a.id, p + Vector3.up * (h * 0.5f),
                        new Vector3(0.28f, Mathf.Max(3.5f, h), 0.28f), steel);
                    break;
                case "tree":
                    Part(root.transform, PrimitiveType.Cylinder, a.id + "_Trunk", p + Vector3.up * 1.6f, new Vector3(0.45f, 3.2f, 0.45f), sandstone);
                    Part(root.transform, PrimitiveType.Sphere, a.id + "_Canopy", p + Vector3.up * 4.2f, new Vector3(3.2f, 2.8f, 3.2f), green);
                    break;
                case "vendor_stall":
                case "vendor_cart":
                case "vendor_goods":
                    Part(root.transform, PrimitiveType.Cube, a.id, p + Vector3.up * (h * 0.5f + 0.3f),
                        new Vector3(w, Mathf.Max(0.6f, h), d), awningOrange);
                    break;
                case "bench":
                case "twin_bins":
                case "electrical_equipment":
                case "street_name_board":
                    Part(root.transform, PrimitiveType.Cube, a.id, p + Vector3.up * (h * 0.5f + 0.2f),
                        new Vector3(Mathf.Max(0.4f, w), Mathf.Max(0.4f, h), Mathf.Max(0.3f, d)), steel);
                    break;
                default:
                    Part(root.transform, PrimitiveType.Cube, a.id, p + Vector3.up * (h * 0.5f),
                        new Vector3(w, h, d), concrete);
                    break;
            }
        }
        return root;
    }

    private static Vector3 AssetPosition(ChawlaAssetData a)
    {
        if (a.game != null && (Mathf.Abs(a.game.x) > 0.01f || Mathf.Abs(a.game.z) > 0.01f))
            return new Vector3(a.game.x * GAME_UNIT_M - ORIGIN_X, 0.48f, a.game.z * GAME_UNIT_M - ORIGIN_Z);
        float east = a.local_x_cm / 100f;
        float north = a.local_y_cm / 100f;
        // enuToGame: x = 2232 + (east - 15.18)/0.75 ; z = 1096 - (north + 2.65)/0.75
        return new Vector3(218.82f + east, 0.48f, 9.35f - north);
    }

    private static void BuildCommercial(Transform parent, ChawlaAssetData a, Vector3 p,
        float w, float d, float h, float yaw, Material concrete, Material sandstone,
        Material cream, Material glass, Material awnBlue, Material awnOrange, Material gold)
    {
        var go = new GameObject(a.id + "_" + a.name);
        go.transform.SetParent(parent, false);
        go.transform.position = p;
        go.transform.localRotation = Quaternion.Euler(0f, yaw, 0f);

        int floors = Mathf.Max(1, Mathf.RoundToInt(h / 3.4f));
        var wall = (a.id.GetHashCode() & 1) == 0 ? cream : sandstone;
        Part(go.transform, PrimitiveType.Cube, "MainBody", new Vector3(0f, h * 0.5f, 0f), new Vector3(w, h, d), wall);
        Part(go.transform, PrimitiveType.Cube, "Parapet", new Vector3(0f, h + 0.45f, 0f), new Vector3(w + 0.3f, 0.9f, d + 0.3f), concrete);
        Part(go.transform, PrimitiveType.Cube, "ShopAwning", new Vector3(0f, 3.3f, d * 0.5f + 1.0f),
            new Vector3(w * 0.94f, 0.24f, 2.0f), (a.id.GetHashCode() & 2) == 0 ? awnBlue : awnOrange);
        Part(go.transform, PrimitiveType.Cube, "ShopSign", new Vector3(0f, 4.6f, d * 0.5f + 0.08f),
            new Vector3(w * 0.78f, 1.1f, 0.12f), gold);

        // Window bands per floor (front and back facades)
        float fh = h / floors;
        for (int f = 1; f < floors; f++)
        {
            float y = f * fh;
            Part(go.transform, PrimitiveType.Cube, "WindowsF_" + f, new Vector3(0f, y, d * 0.5f + 0.06f),
                new Vector3(w * 0.82f, fh * 0.42f, 0.12f), glass);
            Part(go.transform, PrimitiveType.Cube, "WindowsB_" + f, new Vector3(0f, y, -d * 0.5f - 0.06f),
                new Vector3(w * 0.82f, fh * 0.42f, 0.12f), glass);
        }
    }

    private static void BuildMunicipalArch(Transform parent, ChawlaAssetData a, Vector3 p,
        Material concrete, Material steel, Material gold, Material cream)
    {
        var go = new GameObject(a.id + "_MunicipalClockArch");
        go.transform.SetParent(parent, false);
        go.transform.position = p;
        // rotation_z = 90 deg in ENU => span runs north-south along Unity Z
        float span = a.width_m;
        float thickness = Mathf.Max(3f, a.depth_m);
        float height = a.height_m;
        Part(go.transform, PrimitiveType.Cube, "PillarN", new Vector3(0f, height * 0.28f, -span * 0.5f),
            new Vector3(thickness, height * 0.56f, thickness), concrete);
        Part(go.transform, PrimitiveType.Cube, "PillarS", new Vector3(0f, height * 0.28f, span * 0.5f),
            new Vector3(thickness, height * 0.56f, thickness), concrete);

        // Curved parabolic arch ribs (parametrized segments between pillar tops)
        const int segments = 14;
        float baseY = height * 0.56f;
        float rise = height - baseY;
        for (int i = 0; i < segments; i++)
        {
            float t0 = i / (float)segments, t1 = (i + 1) / (float)segments;
            float z0 = Mathf.Lerp(-span * 0.5f, span * 0.5f, t0);
            float z1 = Mathf.Lerp(-span * 0.5f, span * 0.5f, t1);
            float y0 = baseY + rise * (1f - Mathf.Pow(t0 * 2f - 1f, 2f));
            float y1 = baseY + rise * (1f - Mathf.Pow(t1 * 2f - 1f, 2f));
            Vector3 v0 = new Vector3(0f, y0, z0), v1 = new Vector3(0f, y1, z1);
            Vector3 mid = (v0 + v1) * 0.5f;
            float len = Vector3.Distance(v0, v1);
            var seg = Part(go.transform, PrimitiveType.Cube, "ArchRib_" + i, mid,
                new Vector3(thickness * 0.78f, 1.5f, len * 1.06f), concrete);
            seg.transform.localRotation = Quaternion.LookRotation(v1 - v0) * Quaternion.Euler(90f, 0f, 0f);
        }
        Part(go.transform, PrimitiveType.Cylinder, "ClockHousing", new Vector3(0f, height * 0.78f, 0f),
            new Vector3(4.4f, 1.4f, 4.4f), steel);
        Part(go.transform, PrimitiveType.Cylinder, "ClockFace", new Vector3(2.1f, height * 0.78f, 0f),
            new Vector3(3.6f, 0.2f, 3.6f), gold);
        Part(go.transform, PrimitiveType.Cube, "NameBoard", new Vector3(0f, height * 0.68f, 0f),
            new Vector3(1.2f, 1.4f, span * 0.52f), cream);
    }

    private static void BuildFlyoverDeck(Transform parent, ChawlaAssetData a, Vector3 p,
        float w, float d, float h, Material concrete, Material asphalt, Material steel)
    {
        var go = new GameObject(a.id + "_NH141Flyover");
        go.transform.SetParent(parent, false);
        go.transform.position = p;
        Part(go.transform, PrimitiveType.Cube, "Deck", new Vector3(0f, h - 0.7f, 0f), new Vector3(w, 1.4f, d), concrete);
        Part(go.transform, PrimitiveType.Cube, "Road", new Vector3(0f, h + 0.08f, 0f), new Vector3(w - 1f, 0.16f, d), asphalt);
        foreach (float s in new[] { -1f, 1f })
            Part(go.transform, PrimitiveType.Cube, "Barrier_" + s, new Vector3(s * (w * 0.5f - 0.3f), h + 0.65f, 0f),
                new Vector3(0.6f, 1.3f, d), concrete);
        foreach (float pz in new[] { -d * 0.32f, 0f, d * 0.32f })
            Part(go.transform, PrimitiveType.Cylinder, "Pier_" + pz, new Vector3(0f, (h - 1.4f) * 0.5f, pz),
                new Vector3(2.2f, h - 1.4f, 2.2f), concrete);
    }

    private static GameObject Part(Transform parent, PrimitiveType type, string name,
        Vector3 localPos, Vector3 localScale, Material mat)
    {
        var go = GameObject.CreatePrimitive(type);
        go.name = name;
        go.transform.SetParent(parent, false);
        go.transform.localPosition = localPos;
        go.transform.localScale = localScale;
        var r = go.GetComponent<Renderer>();
        if (r != null) r.sharedMaterial = mat;
        var c = go.GetComponent<Collider>();
        if (c != null) Object.DestroyImmediate(c);
        return go;
    }
}
