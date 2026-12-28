// Advanced Multi-Layer Gerstner Wave, Fresnel & Shoreline Water Shader

export function createOceanWater(scene, world, p0) {
  const waterUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(...p0.sunDir).normalize() },
    uSunCol: { value: new THREE.Color(p0.sunCol) },
    uSkyCol: { value: new THREE.Color(p0.horizon) },
    uWaveScale: { value: 1.0 },
    uQuality: { value: 1.0 }
  };

  const oceanMat = new THREE.ShaderMaterial({
    uniforms: waterUniforms,
    transparent: true,
    vertexShader: `
      uniform float uTime;
      uniform float uWaveScale;
      varying vec3 vWorldPos;
      varying float vWaveH;

      vec3 gerstner(vec2 pos, vec2 dir, float steepness, float wavelength, float speed, float t) {
        float k = 6.28318 / wavelength;
        float c = sqrt(9.8 / k) * speed;
        vec2 d = normalize(dir);
        float f = k * (dot(d, pos) - c * t);
        float a = (steepness / k) * uWaveScale;
        return vec3(d.x * a * cos(f), a * sin(f), d.y * a * cos(f));
      }

      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vec2 xz = wp.xz;
        vec3 disp = vec3(0.0);
        disp += gerstner(xz, vec2(0.85, 0.52), 0.16, 46.0, 1.0, uTime);
        disp += gerstner(xz, vec2(-0.45, 0.89), 0.12, 28.0, 1.15, uTime);
        disp += gerstner(xz, vec2(0.32, -0.94), 0.08, 15.0, 1.35, uTime);
        wp.xyz += disp;
        vWorldPos = wp.xyz;
        vWaveH = disp.y;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunCol;
      uniform vec3 uSkyCol;
      uniform float uWaveScale;
      varying vec3 vWorldPos;
      varying float vWaveH;

      void main() {
        vec2 p = vWorldPos.xz * 0.065;
        float w1 = sin(p.x * 1.9 + uTime * 1.45) * cos(p.y * 1.6 - uTime * 1.2);
        float w2 = sin(p.x * 4.3 - uTime * 2.1 + p.y * 3.1) * 0.45;
        float w3 = cos(p.x * 8.7 + uTime * 2.8 - p.y * 6.4) * 0.22;
        vec3 n = normalize(vec3((w1 + w2 + w3) * 0.11 * uWaveScale, 1.0, (w1 - w2 + w3) * 0.11 * uWaveScale));

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.4);

        // Depth-inspired Kutch coast color (shallow turquoise near island -> deep Arabian Sea)
        vec3 deepCol = vec3(0.025, 0.21, 0.34);
        vec3 shallowCol = vec3(0.07, 0.46, 0.56);
        float crest = clamp(0.45 + vWaveH * 0.55 + w1 * 0.22, 0.0, 1.0);
        vec3 waterCol = mix(deepCol, shallowCol, crest);

        // Sky reflection + sun specular
        vec3 col = mix(waterCol, uSkyCol * 0.9, clamp(fresnel * 0.72, 0.0, 0.88));
        vec3 halfV = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(n, halfV), 0.0), 110.0);
        col += uSunCol * spec * 1.35;

        // Subtle whitecap foam on steeper wave crests
        float foam = smoothstep(0.32, 0.65, vWaveH + w2 * 0.25) * clamp(uWaveScale * 0.55, 0.0, 1.0);
        col = mix(col, vec3(0.88, 0.93, 0.96), foam * 0.45);

        gl_FragColor = vec4(col, 0.94);
      }
    `
  });

  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(world.WORLD_W * 2.4, world.WORLD_D * 2.4, 140, 90),
    oceanMat
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.set(world.WORLD_W / 2, 0.0, world.WORLD_D / 2);
  scene.add(ocean);
  return { ocean, waterUniforms };
}
