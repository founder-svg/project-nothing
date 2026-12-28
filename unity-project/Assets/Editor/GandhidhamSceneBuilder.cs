using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;

public static class GandhidhamSceneBuilder
{
    [MenuItem("Gandhidham/Build Island & Swaminarayan Scene")]
    public static void BuildScene()
    {
        var scene = EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects, NewSceneMode.Single);

        // 1. Golden-hour GTA 6 / RDR 2 Lighting & Fog
        RenderSettings.fog = true;
        RenderSettings.fogMode = FogMode.ExponentialSquared;
        RenderSettings.fogColor = new Color(0.85f, 0.45f, 0.41f, 1f);
        RenderSettings.fogDensity = 0.0012f;

        var sun = Object.FindFirstObjectByType<Light>();
        if (sun != null)
        {
            sun.color = new Color(1.0f, 0.82f, 0.50f);
            sun.intensity = 1.6f;
            sun.transform.rotation = Quaternion.Euler(22f, -125f, 0f);
            sun.shadows = LightShadows.Soft;
        }

        // 2. Island Map Ground Plane (16:9 ratio matching island_map.jpg)
        var ground = GameObject.CreatePrimitive(PrimitiveType.Plane);
        ground.name = "Gandhidham_Island_Ground";
        ground.transform.position = Vector3.zero;
        ground.transform.localScale = new Vector3(192f, 1f, 108f);

        var tex = AssetDatabase.LoadAssetAtPath<Texture2D>("Assets/Maps/island_map.jpg");
        if (tex != null)
        {
            var mat = new Material(Shader.Find("Standard"));
            mat.mainTexture = tex;
            ground.GetComponent<Renderer>().sharedMaterial = mat;
        }

        // 3. Place Swaminarayan Nutan Mandir (OBJ works natively without extra packages)
        var templeAsset = AssetDatabase.LoadAssetAtPath<GameObject>(
            "Assets/Models/SwaminarayanTemple/Swaminarayan_Nutan_Mandir_Anjar_Prototype.obj"
        );
        if (templeAsset != null)
        {
            var temple = (GameObject)PrefabUtility.InstantiatePrefab(templeAsset);
            temple.name = "Shree_Swaminarayan_Nutan_Mandir_Anjar";
            temple.transform.position = new Vector3(-420f, 0f, 180f);
            temple.transform.localScale = Vector3.one;
        }

        // 4. Camera setup overlooking Anjar temple & island
        var cam = Camera.main;
        if (cam != null)
        {
            cam.transform.position = new Vector3(-420f, 22f, 130f);
            cam.transform.LookAt(new Vector3(-420f, 8f, 180f));
            cam.farClipPlane = 4000f;
        }

        EditorSceneManager.SaveScene(scene, "Assets/Scenes/Gandhidham_Main.unity");
        AssetDatabase.SaveAssets();
        Debug.Log("Gandhidham Metro 3D Unity scene created at Assets/Scenes/Gandhidham_Main.unity");
    }
}
