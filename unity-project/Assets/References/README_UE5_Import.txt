# Shree Swaminarayan Nutan Mandir, Anjar — UE5 Prototype

Files: GLB and OBJ procedural model, build script, placement manifest.

Reference: official Shree Swaminarayan Dharmasandesh March 2024, page 24, which shows a frontal photograph of the sandstone-coloured temple with broad central stairs and landscaped foreground. The pratishta festival was 9–15 April 2024; idol installation 14 April 2024.

This is a first-pass procedural visual prototype, not an exact CAD/photogrammetry reconstruction. Only one frontal reference image description was available. Side/rear geometry, dimensions, detailed carvings and interior are approximate.

## UE5 import
1. Import the GLB using the Interchange glTF importer (enable the glTF importer plugin if needed).
2. Check scale; model units are metres. Unreal uses centimetres, so import scale should be 100 if the importer does not convert units automatically.
3. Set the ground-level origin at the centre of the temple footprint. Front entrance faces local -Y.
4. Use the JSON manifest for provisional dimensions and component inventory.
5. Obtain verified GPS coordinates for the exact entrance before geospatial placement. The manifest intentionally leaves latitude/longitude null rather than inventing coordinates.
6. For a production asset, replace procedural ornament with sculpted/photogrammetric details, create collision and LODs, and validate from multiple reference angles.
