// Converts a binary glTF (.glb) into Unity-native .obj + .mtl (+ embedded textures).
// No external packages required. Usage: node tools/glb-to-obj.mjs <input.glb> [output.obj]
import fs from 'node:fs';
import path from 'node:path';

const COMPONENT = {
  5120: { size: 1, read: (b, o) => b.readInt8(o) },
  5121: { size: 1, read: (b, o) => b.readUInt8(o) },
  5122: { size: 2, read: (b, o) => b.readInt16LE(o) },
  5123: { size: 2, read: (b, o) => b.readUInt16LE(o) },
  5125: { size: 4, read: (b, o) => b.readUInt32LE(o) },
  5126: { size: 4, read: (b, o) => b.readFloatLE(o) },
};
const TYPE_COUNT = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };

function parseGlb(file) {
  const buf = fs.readFileSync(file);
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('Not a binary glTF (.glb): ' + file);
  let offset = 12;
  let json = null;
  let bin = Buffer.alloc(0);
  while (offset + 8 <= buf.length) {
    const len = buf.readUInt32LE(offset);
    const type = buf.readUInt32LE(offset + 4);
    const data = buf.subarray(offset + 8, offset + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(data.toString('utf8'));
    if (type === 0x004e4942) bin = data;
    offset += 8 + len;
  }
  if (!json) throw new Error('GLB missing JSON chunk: ' + file);
  return { json, bin };
}

function readAccessor(gltf, bin, index) {
  const acc = gltf.accessors[index];
  if (!acc) throw new Error('Missing accessor ' + index);
  const comp = COMPONENT[acc.componentType];
  const n = TYPE_COUNT[acc.type];
  if (!comp || !n) throw new Error('Unsupported accessor type ' + acc.componentType + '/' + acc.type);
  if (acc.sparse) throw new Error('Sparse accessors are not supported');
  const bv = gltf.bufferViews[acc.bufferView];
  const byteStride = bv.byteStride || comp.size * n;
  const base = (bv.byteOffset || 0) + (acc.byteOffset || 0);
  const out = new Array(acc.count);
  for (let i = 0; i < acc.count; i++) {
    const row = new Array(n);
    for (let c = 0; c < n; c++) {
      let v = comp.read(bin, base + i * byteStride + c * comp.size);
      if (acc.normalized && acc.componentType !== 5126) {
        const max = acc.componentType === 5121 ? 255 : acc.componentType === 5123 ? 65535 : acc.componentType === 5120 ? 127 : 32767;
        v = Math.max(v / max, -1);
      }
      row[c] = v;
    }
    out[i] = row;
  }
  return out;
}

// Column-major 4x4 matrices
const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
function mul(a, b) {
  const o = new Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return o;
}
function nodeMatrix(node) {
  if (node.matrix) return node.matrix.slice();
  const t = node.translation || [0, 0, 0];
  const q = node.rotation || [0, 0, 0, 1];
  const s = node.scale || [1, 1, 1];
  const [x, y, z, w] = q;
  const xx = x * x, yy = y * y, zz = z * z, xy = x * y, xz = x * z, yz = y * z, wx = w * x, wy = w * y, wz = w * z;
  return [
    (1 - 2 * (yy + zz)) * s[0], (2 * (xy + wz)) * s[0], (2 * (xz - wy)) * s[0], 0,
    (2 * (xy - wz)) * s[1], (1 - 2 * (xx + zz)) * s[1], (2 * (yz + wx)) * s[1], 0,
    (2 * (xz + wy)) * s[2], (2 * (yz - wx)) * s[2], (1 - 2 * (xx + yy)) * s[2], 0,
    t[0], t[1], t[2], 1,
  ];
}
function transformPoint(m, p) {
  return [
    m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
    m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
    m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
  ];
}
function transformNormal(m, n) {
  // Inverse-transpose of upper 3x3, approximated via adjugate for general transforms
  const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
  const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g;
  const D = c * h - b * i, E = a * i - c * g, F = b * g - a * h;
  const G = b * f - c * e, H = c * d - a * f, I = a * e - b * d;
  // adjugate transpose column-major
  const r = [
    A * n[0] + D * n[1] + G * n[2],
    B * n[0] + E * n[1] + H * n[2],
    C * n[0] + F * n[1] + I * n[2],
  ];
  const len = Math.hypot(r[0], r[1], r[2]) || 1;
  return [r[0] / len, r[1] / len, r[2] / len];
}

function convert(glbPath, objPath) {
  const { json, bin } = parseGlb(glbPath);
  const base = path.basename(objPath, '.obj');
  const mtlPath = path.join(path.dirname(objPath), base + '.mtl');
  const texDir = path.join(path.dirname(objPath), base + '_textures');

  const lines = ['# Converted from ' + path.basename(glbPath) + ' by tools/glb-to-obj.mjs', 'mtllib ' + base + '.mtl'];
  const mtl = ['# Materials converted from ' + path.basename(glbPath)];
  let vCount = 0, vtCount = 0, vnCount = 0, faces = 0;
  const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];

  // Extract embedded images
  const texFiles = [];
  for (let i = 0; i < (json.images || []).length; i++) {
    const img = json.images[i];
    if (img.bufferView === undefined) { texFiles.push(null); continue; }
    const bv = json.bufferViews[img.bufferView];
    const ext = img.mimeType === 'image/jpeg' ? 'jpg' : 'png';
    const name = `${base}_tex_${i}.${ext}`;
    fs.mkdirSync(texDir, { recursive: true });
    fs.writeFileSync(path.join(texDir, name), bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength));
    texFiles.push(name);
  }

  // Materials
  for (let i = 0; i < (json.materials || []).length; i++) {
    const m = json.materials[i];
    const pbr = m.pbrMetallicRoughness || {};
    const [r, g, b, a] = pbr.baseColorFactor || [0.8, 0.8, 0.8, 1];
    mtl.push(`newmtl mat_${i}`, `Kd ${r} ${g} ${b}`, `d ${a}`, `Ns ${Math.round((pbr.roughnessFactor ?? 0.8) * 100)}`);
    const texIndex = pbr.baseColorTexture?.index;
    if (texIndex !== undefined && json.textures?.[texIndex]?.source !== undefined) {
      const tex = texFiles[json.textures[texIndex].source];
      if (tex) mtl.push('map_Kd ' + base + '_textures/' + tex);
    }
    mtl.push('');
  }

  const nodes = json.nodes || [];
  const scene = json.scenes?.[json.scene || 0];
  const roots = scene?.nodes || nodes.map((_, i) => i);
  let objIndex = 0;

  function visit(nodeIndex, parent) {
    const node = nodes[nodeIndex];
    if (!node) return;
    const world = mul(parent, nodeMatrix(node));
    if (node.mesh !== undefined) {
      const mesh = json.meshes[node.mesh];
      for (const prim of mesh.primitives || []) {
        if ((prim.mode ?? 4) !== 4) continue;
        const pos = readAccessor(json, bin, prim.attributes.POSITION);
        const uv = prim.attributes.TEXCOORD_0 !== undefined ? readAccessor(json, bin, prim.attributes.TEXCOORD_0) : null;
        const nor = prim.attributes.NORMAL !== undefined ? readAccessor(json, bin, prim.attributes.NORMAL) : null;
        const idx = prim.indices !== undefined ? readAccessor(json, bin, prim.indices).map((r) => r[0]) : pos.map((_, i) => i);
        if (nor) {
          for (const n of nor) {
            const tn = transformNormal(world, n);
            lines.push(`vn ${tn[0].toFixed(6)} ${tn[1].toFixed(6)} ${tn[2].toFixed(6)}`);
            vnCount++;
          }
        }
        lines.push(`o ${mesh.name || 'mesh'}_${objIndex++}`);
        if (prim.material !== undefined) lines.push('usemtl mat_' + prim.material);
        for (const p of pos) {
          const t = transformPoint(world, p);
          for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], t[k]); max[k] = Math.max(max[k], t[k]); }
          lines.push(`v ${t[0].toFixed(6)} ${t[1].toFixed(6)} ${t[2].toFixed(6)}`);
          vCount++;
        }
        if (uv) for (const t of uv) { lines.push(`vt ${t[0].toFixed(6)} ${(1 - t[1]).toFixed(6)}`); vtCount++; }
        const nvBase = vnCount - (nor ? nor.length : 0);
        for (let i = 0; i + 2 < idx.length; i += 3) {
          const a = idx[i] + 1, b = idx[i + 1] + 1, c = idx[i + 2] + 1;
          if (nor) lines.push(`f ${a}/${uv ? a : ''}/${nvBase + a} ${b}/${uv ? b : ''}/${nvBase + b} ${c}/${uv ? c : ''}/${nvBase + c}`);
          else if (uv) lines.push(`f ${a}/${a} ${b}/${b} ${c}/${c}`);
          else lines.push(`f ${a} ${b} ${c}`);
          faces++;
        }
      }
    }
    for (const child of node.children || []) visit(child, world);
  }
  for (const root of roots) visit(root, IDENTITY);

  fs.writeFileSync(objPath, lines.join('\n') + '\n');
  fs.writeFileSync(mtlPath, mtl.join('\n') + '\n');
  console.log(`${path.basename(objPath)}: ${vCount} verts, ${faces} faces, ${(json.materials || []).length} materials, ${texFiles.filter(Boolean).length} textures`);
  console.log(`  bounds: min=[${min.map((v) => v.toFixed(3))}] max=[${max.map((v) => v.toFixed(3))}] size=[${min.map((v, i) => (max[i] - v).toFixed(3))}]`);
}

const [glb, obj] = process.argv.slice(2);
if (!glb) {
  console.error('Usage: node tools/glb-to-obj.mjs <input.glb> [output.obj]');
  process.exit(1);
}
convert(glb, obj || path.join(path.dirname(glb), path.basename(glb, '.glb') + '.obj'));
