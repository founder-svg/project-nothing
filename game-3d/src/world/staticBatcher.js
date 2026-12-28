// Zero-dependency static geometry batcher for Three.js r147+.
// Merges compatible static meshes by canonical material & shadow signature while preserving
// world transforms, normals, UVs, PBR textures, emissives, transparency, and shadow flags.

function matSignature(mat, castShadow, receiveShadow) {
  const col = mat.color ? mat.color.getHexString() : "none";
  const em = mat.emissive ? mat.emissive.getHexString() : "none";
  const mapId = mat.map ? mat.map.uuid : "";
  const bmpId = mat.bumpMap ? mat.bumpMap.uuid : "";
  const rghId = mat.roughnessMap ? mat.roughnessMap.uuid : "";
  const emMapId = mat.emissiveMap ? mat.emissiveMap.uuid : "";
  const r = mat.roughness !== undefined ? mat.roughness.toFixed(2) : "";
  const m = mat.metalness !== undefined ? mat.metalness.toFixed(2) : "";
  const bs = mat.bumpScale !== undefined ? mat.bumpScale.toFixed(2) : "";
  const ei = mat.emissiveIntensity !== undefined ? mat.emissiveIntensity.toFixed(2) : "";
  const op = mat.opacity !== undefined ? mat.opacity.toFixed(2) : "1.00";
  return [
    mat.type || "M",
    col, em, ei, r, m, bs,
    mat.transparent ? 1 : 0, op,
    mat.side ?? 0,
    mat.depthWrite === false ? 0 : 1,
    mapId, bmpId, rghId, emMapId,
    castShadow ? 1 : 0,
    receiveShadow ? 1 : 0
  ].join("|");
}

function mergeBucket(items, canonicalMat, castShadow, receiveShadow, name) {
  let totalVerts = 0;
  const prepared = [];
  const normalMat = new THREE.Matrix3();
  const vec = new THREE.Vector3();

  for (let i = 0; i < items.length; i++) {
    const mesh = items[i];
    const src = mesh.geometry;
    if (!src || !src.attributes || !src.attributes.position) continue;
    const geo = src.index ? src.toNonIndexed() : src.clone();
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const posAttr = geo.attributes.position;
    const vCount = posAttr.count;
    if (vCount === 0) { geo.dispose(); continue; }

    totalVerts += vCount;
    prepared.push({ geo, vCount, matrixWorld: mesh.matrixWorld });
  }

  if (totalVerts === 0) return null;

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  let offset3 = 0;
  let offset2 = 0;

  for (let i = 0; i < prepared.length; i++) {
    const { geo, vCount, matrixWorld } = prepared[i];
    const posAttr = geo.attributes.position;
    const normAttr = geo.attributes.normal;
    const uvAttr = geo.attributes.uv;

    normalMat.getNormalMatrix(matrixWorld);

    for (let v = 0; v < vCount; v++) {
      vec.fromBufferAttribute(posAttr, v).applyMatrix4(matrixWorld);
      positions[offset3] = vec.x;
      positions[offset3 + 1] = vec.y;
      positions[offset3 + 2] = vec.z;

      vec.fromBufferAttribute(normAttr, v).applyMatrix3(normalMat).normalize();
      normals[offset3] = vec.x;
      normals[offset3 + 1] = vec.y;
      normals[offset3 + 2] = vec.z;
      offset3 += 3;

      if (uvAttr) {
        uvs[offset2] = uvAttr.getX(v);
        uvs[offset2 + 1] = uvAttr.getY(v);
      }
      offset2 += 2;
    }

    geo.dispose();
  }

  const mergedGeo = new THREE.BufferGeometry();
  mergedGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  mergedGeo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  mergedGeo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  mergedGeo.computeBoundingSphere();

  const mergedMesh = new THREE.Mesh(mergedGeo, canonicalMat);
  mergedMesh.name = name;
  mergedMesh.castShadow = castShadow;
  mergedMesh.receiveShadow = receiveShadow;
  return mergedMesh;
}

export function batchStaticGroups(groups, { name = "static_batch", disposeRedundantMats = true } = {}) {
  const buckets = new Map();
  const seenMats = new Set();
  const canonicalMats = new Set();
  let beforeCalls = 0;
  const sourceGeos = new Set();

  for (const root of groups) {
    root.updateMatrixWorld(true);
    root.traverse(obj => {
      if (!obj.isMesh || !obj.geometry || !obj.material || Array.isArray(obj.material)) return;
      beforeCalls++;
      sourceGeos.add(obj.geometry);
      const mat = obj.material;
      seenMats.add(mat);
      const key = matSignature(mat, obj.castShadow, obj.receiveShadow);
      let bucket = buckets.get(key);
      if (!bucket) {
        bucket = { mat, castShadow: obj.castShadow, receiveShadow: obj.receiveShadow, items: [] };
        buckets.set(key, bucket);
        canonicalMats.add(mat);
      }
      bucket.items.push(obj);
    });
  }

  const group = new THREE.Group();
  group.name = name;
  let idx = 0;
  for (const bucket of buckets.values()) {
    const merged = mergeBucket(bucket.items, bucket.mat, bucket.castShadow, bucket.receiveShadow, `${name}_${idx++}`);
    if (merged) group.add(merged);
  }

  // Dispose original individual geometries (source textures remain intact on canonical materials)
  for (const g of sourceGeos) g.dispose();

  let disposedMaterials = 0;
  if (disposeRedundantMats) {
    for (const m of seenMats) {
      if (!canonicalMats.has(m) && typeof m.dispose === "function") {
        m.dispose();
        disposedMaterials++;
      }
    }
  }

  return {
    group,
    beforeCalls,
    afterCalls: group.children.length,
    bucketCount: buckets.size,
    disposedMaterials
  };
}

export function batchObjectInPlace(root, { name = "lod_batch" } = {}) {
  // Collect meshes in local coordinates relative to root
  const savedPos = root.position.clone();
  const savedRot = root.rotation.clone();
  const savedScale = root.scale.clone();
  root.position.set(0, 0, 0);
  root.rotation.set(0, 0, 0);
  root.scale.set(1, 1, 1);

  const res = batchStaticGroups([root], { name, disposeRedundantMats: true });
  while (root.children.length > 0) root.remove(root.children[0]);
  while (res.group.children.length > 0) root.add(res.group.children[0]);

  root.position.copy(savedPos);
  root.rotation.copy(savedRot);
  root.scale.copy(savedScale);
  root.updateMatrixWorld(true);
  return { beforeCalls: res.beforeCalls, afterCalls: res.afterCalls };
}
