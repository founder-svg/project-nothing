// Multi-scale Procedural Erosion Noise for Kutch / Gandhidham Terrain
// Combines Domain Warping, Ridged Multifractal Noise, and Hydraulic/Thermal Erosion masks
// while preserving flat playable zones (roads, buildings, ports, runways).

function hash2(ix, iz) {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothstep(t) {
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function valueNoise2D(x, z) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = smoothstep(x - ix);
  const fz = smoothstep(z - iz);
  const v00 = hash2(ix, iz);
  const v10 = hash2(ix + 1, iz);
  const v01 = hash2(ix, iz + 1);
  const v11 = hash2(ix + 1, iz + 1);
  return lerp(lerp(v00, v10, fx), lerp(v01, v11, fx), fz);
}

export function fbm2D(x, z, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1.0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2D(x * freq, z * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

export function ridgedMultifractal2D(x, z, octaves = 4) {
  let sum = 0;
  let amp = 0.55;
  let freq = 1.0;
  let weight = 1.0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    let n = 1.0 - Math.abs(valueNoise2D(x * freq, z * freq) * 2.0 - 1.0);
    n = n * n * weight;
    weight = Math.max(0.15, Math.min(1.0, n * 1.8));
    sum += n * amp;
    norm += amp;
    freq *= 2.12;
    amp *= 0.48;
  }
  return sum / norm;
}

// Samples domain-warped elevation + hydraulic/thermal erosion masks in tile coordinates (c, r)
export function sampleTerrainField(c, r) {
  const nx = c * 0.045;
  const nz = r * 0.045;

  // Domain warping breaks up grid-aligned repetition
  const wx = (fbm2D(nx + 5.2, nz + 1.3, 3) - 0.5) * 1.65;
  const wz = (fbm2D(nx + 1.7, nz + 9.4, 3) - 0.5) * 1.65;

  const base = fbm2D(nx + wx, nz + wz, 4);
  const ridge = ridgedMultifractal2D((nx + wx) * 1.4, (nz + wz) * 1.4, 4);

  // Hydraulic gully / dry Kutch riverbed channel mask (narrow valleys where ridged flow concentrates)
  const flowVal = Math.abs(fbm2D(nx * 1.8 + wx * 0.7, nz * 1.8 + wz * 0.7, 3) - 0.5) * 2.0;
  const riverbedMask = Math.max(0, 1.0 - flowVal * 4.2);

  // Thermal talus / rocky slope mask
  const eps = 0.18;
  const hR = ridgedMultifractal2D((nx + eps + wx) * 1.4, (nz + wz) * 1.4, 3);
  const hU = ridgedMultifractal2D((nx + wx) * 1.4, (nz + eps + wz) * 1.4, 3);
  const slope = Math.min(1.0, Math.hypot(hR - ridge, hU - ridge) * 3.8);

  // Carve subtle gullies along dry riverbeds & raise rocky Kutch ridges
  const elevation = Math.max(0, (base * 1.35 + ridge * 1.85 - riverbedMask * 0.55));
  const erosionMask = Math.min(1.0, slope * 0.7 + riverbedMask * 0.5);

  return { elevation, ridge, erosionMask, riverbedMask, slope };
}
