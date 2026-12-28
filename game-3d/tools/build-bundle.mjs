import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const entryFile = path.join(rootDir, "src", "main.js");
const outFile = path.join(rootDir, "dist", "main.bundle.js");

const visited = new Map();
const order = [];

function toId(filePath) {
  return "./" + path.relative(rootDir, filePath).replace(/\\/g, "/");
}

function collect(filePath) {
  const abs = path.resolve(filePath);
  if (visited.has(abs)) return;
  visited.set(abs, true);
  const src = fs.readFileSync(abs, "utf8");
  const importRegex = /import\s+\{[\s\S]*?\}\s+from\s+["']([^"']+)["'];?/g;
  let m;
  while ((m = importRegex.exec(src)) !== null) {
    const depAbs = path.resolve(path.dirname(abs), m[1]);
    collect(depAbs);
  }
  order.push({ abs, id: toId(abs), src });
}

function transformModule(abs, src) {
  let code = src.replace(
    /import\s+\{([\s\S]*?)\}\s+from\s+["']([^"']+)["'];?/g,
    (_, names, spec) => {
      const depId = toId(path.resolve(path.dirname(abs), spec));
      const cleanNames = names.replace(/\s+as\s+/g, ": ");
      return `const {${cleanNames}} = __req(${JSON.stringify(depId)});`;
    }
  );

  const exportedNames = [];
  code = code.replace(/export\s+function\s+([A-Za-z_$][\w$]*)/g, (_, name) => {
    exportedNames.push(name);
    return `function ${name}`;
  });
  code = code.replace(/export\s+(const|let|var)\s+([A-Za-z_$][\w$]*)/g, (_, kw, name) => {
    exportedNames.push(name);
    return `${kw} ${name}`;
  });

  if (exportedNames.length) {
    code += "\n" + exportedNames.map((n) => `__exp.${n} = ${n};`).join("\n");
  }
  return code;
}

collect(entryFile);

const moduleBlocks = order
  .map(({ abs, id, src }) => {
    const body = transformModule(abs, src);
    return `  ${JSON.stringify(id)}: function (__exp, __req) {\n${body}\n  }`;
  })
  .join(",\n");

const bundle = `// Auto-generated browser bundle for file:// & http:// compatibility (node tools/build-bundle.mjs)
(function () {
  const __mods = {
${moduleBlocks}
  };
  const __cache = {};
  function __req(id) {
    if (__cache[id]) return __cache[id];
    const mod = __mods[id];
    if (!mod) throw new Error("Missing bundled module: " + id);
    const exp = {};
    __cache[id] = exp;
    mod(exp, __req);
    return exp;
  }
  __req(${JSON.stringify(toId(entryFile))});
})();
`;

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, bundle, "utf8");
console.log(`Bundled ${order.length} modules -> ${path.relative(rootDir, outFile)} (${bundle.length} bytes)`);
