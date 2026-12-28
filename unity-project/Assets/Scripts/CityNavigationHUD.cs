using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;

namespace GandhidhamMetro
{
    [Serializable]
    public class CityLocationRecord
    {
        public string id;
        public string name;
        public double lat;
        public double lon;
        public float tileC;
        public float tileR;
        public string category;
        public string verificationStatus;
    }

    [Serializable]
    public class CityDbRoot
    {
        public int count;
        public CityLocationRecord[] locations;
    }

    /// <summary>
    /// Live GPS HUD + Searchable 120-Location Gandhidham Directory (press M to toggle).
    /// </summary>
    public class CityNavigationHUD : MonoBehaviour
    {
        public TharRoxxVehicleController playerController;
        private readonly List<CityLocationRecord> _locations = new List<CityLocationRecord>();
        private bool _menuOpen;
        private string _search = "";
        private Vector2 _scroll;
        private CityLocationRecord _waypoint;
        private Texture2D _mapTex;

        private void Start()
        {
            _mapTex = Resources.Load<Texture2D>("island_map");
            string path = Path.Combine(Application.dataPath, "Data/gandhidham_city_db.json");
            if (File.Exists(path))
            {
                try
                {
                    var root = JsonUtility.FromJson<CityDbRoot>(File.ReadAllText(path));
                    if (root != null && root.locations != null)
                        _locations.AddRange(root.locations);
                }
                catch (Exception e)
                {
                    Debug.LogWarning("Could not parse gandhidham_city_db.json: " + e.Message);
                }
            }
        }

        private void Update()
        {
            if (Input.GetKeyDown(KeyCode.M))
                _menuOpen = !_menuOpen;
        }

        private void OnGUI()
        {
            Transform target = playerController != null ? playerController.transform : transform;
            string gps = GeoProjection.FormatLatLon(target.position);
            float kmh = playerController != null ? playerController.CurrentSpeedKmh : 0f;
            string mode = (playerController != null && !playerController.inVehicle) ? "ON FOOT" : "THAR ROXX (RED)";

            GUI.Box(new Rect(14, 14, 340, 84), "");
            GUI.Label(new Rect(24, 20, 320, 22), $"GANDHIDHAM METRO 3D  |  {mode}");
            GUI.Label(new Rect(24, 42, 320, 22), $"GPS: {gps}  |  {kmh:F0} km/h");
            if (_waypoint != null)
            {
                Vector3 wpPos = GeoProjection.LatLonToUnity(_waypoint.lat, _waypoint.lon, target.position.y);
                float dist = Vector3.Distance(target.position, wpPos);
                GUI.Label(new Rect(24, 64, 320, 22), $"Waypoint: {_waypoint.name} ({dist:F0}m)");
            }
            else
            {
                GUI.Label(new Rect(24, 64, 320, 22), "Press [M] City Search | [F] Exit/Enter | [WASD] Drive");
            }

            if (!_menuOpen) return;

            GUI.Box(new Rect(14, 108, 390, 420), "Gandhidham Real-World Directory (120 Locations)");
            _search = GUI.TextField(new Rect(26, 136, 366, 26), _search);

            _scroll = GUI.BeginScrollView(new Rect(24, 170, 370, 345), _scroll, new Rect(0, 0, 348, Mathf.Max(340, _locations.Count * 30)));
            int y = 0;
            string q = _search.Trim().ToLowerInvariant();
            foreach (var loc in _locations)
            {
                if (!string.IsNullOrEmpty(q) && !loc.name.ToLowerInvariant().Contains(q) && !loc.category.ToLowerInvariant().Contains(q))
                    continue;

                Vector3 wp = GeoProjection.LatLonToUnity(loc.lat, loc.lon, 1f);
                float d = Vector3.Distance(target.position, wp);
                if (GUI.Button(new Rect(4, y, 252, 26), $"{loc.name} ({d:F0}m)"))
                {
                    _waypoint = loc;
                }
                if (GUI.Button(new Rect(260, y, 82, 26), "Go") && playerController != null)
                {
                    _waypoint = loc;
                    playerController.TeleportTo(wp + new Vector3(0f, 0f, -14f));
                    _menuOpen = false;
                }
                y += 30;
            }
            GUI.EndScrollView();

            if (_mapTex != null)
            {
                Rect mapRect = new Rect(416, 108, 640, 360);
                GUI.Box(new Rect(410, 102, 652, 392), "Gandhidham Island Map");
                GUI.DrawTexture(mapRect, _mapTex, ScaleMode.StretchToFill);

                float px = Mathf.Clamp01((target.position.x + 1440f) / 2880f);
                float pz = Mathf.Clamp01(1f - (target.position.z + 810f) / 1620f);
                GUI.color = Color.cyan;
                GUI.Box(new Rect(mapRect.x + px * mapRect.width - 5f, mapRect.y + pz * mapRect.height - 5f, 10f, 10f), "");
                if (_waypoint != null)
                {
                    Vector3 wp = GeoProjection.LatLonToUnity(_waypoint.lat, _waypoint.lon, 0f) - new Vector3(1440f, 0f, 810f);
                    float wx = Mathf.Clamp01((wp.x + 1440f) / 2880f);
                    float wz = Mathf.Clamp01(1f - (wp.z + 810f) / 1620f);
                    GUI.color = Color.yellow;
                    GUI.Box(new Rect(mapRect.x + wx * mapRect.width - 5f, mapRect.y + wz * mapRect.height - 5f, 10f, 10f), "");
                }
                GUI.color = Color.white;
            }
        }
    }
}
