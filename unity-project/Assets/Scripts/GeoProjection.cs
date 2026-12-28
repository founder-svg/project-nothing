using UnityEngine;

namespace GandhidhamMetro
{
    /// <summary>
    /// Converts WGS84 (lat, lon) coordinates to local ENU meters and Unity world coordinates.
    /// Matches game-3d/src/world/geoProjection.js scaled to Unity (TILE_SCALE = 12f => 2880m x 1620m).
    /// </summary>
    public static class GeoProjection
    {
        public const float OriginLat = 23.068487f;
        public const float OriginLon = 70.1447557f;
        public const float RoundaboutEastM = 15.18f;
        public const float RoundaboutNorthM = -2.65f;
        public const float AnchorTileX = 139.5f;
        public const float AnchorTileZ = 68.5f;
        public const float TileScale = 12f; // 12m per tile in Unity
        public const float MetersPerTile = 12f;

        private const float MetersPerDegLat = 110574f;
        private static readonly float MetersPerDegLon = 111320f * Mathf.Cos(OriginLat * Mathf.Deg2Rad);

        public static Vector3 LatLonToUnity(double lat, double lon, float y = 0f)
        {
            float eastM = (float)((lon - OriginLon) * MetersPerDegLon);
            float northM = (float)((lat - OriginLat) * MetersPerDegLat);
            float tileX = AnchorTileX + (eastM - RoundaboutEastM) / MetersPerTile;
            float tileZ = AnchorTileZ - (northM - RoundaboutNorthM) / MetersPerTile;
            return new Vector3(tileX * TileScale, y, (135f - tileZ) * TileScale);
        }

        public static void UnityToLatLon(Vector3 pos, out double lat, out double lon)
        {
            float tileX = pos.x / TileScale;
            float tileZ = 135f - (pos.z / TileScale);
            float eastM = RoundaboutEastM + (tileX - AnchorTileX) * MetersPerTile;
            float northM = RoundaboutNorthM - (tileZ - AnchorTileZ) * MetersPerTile;
            lat = OriginLat + northM / MetersPerDegLat;
            lon = OriginLon + eastM / MetersPerDegLon;
        }

        public static string FormatLatLon(Vector3 pos)
        {
            UnityToLatLon(pos, out double lat, out double lon);
            return $"{lat:F5}°N, {lon:F5}°E";
        }
    }
}
