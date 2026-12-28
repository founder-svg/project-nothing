// Volumetric Raymarched Cloud Sky Layer with Quality-Scaled Steps & Wind Drift

export function createVolumetricClouds(scene, p0) {
  const cloudUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(...p0.sunDir).normalize() },
    uSunCol: { value: new THREE.Color(p0.sunCol) },
    uSkyCol: { value: new THREE.Color(p0.horizon) },
    uCoverage: { value: 0.44 },
    uSteps: { value: 8 },
    uNightFactor: { value: 0.2 }
  };

  const cloudMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    uniforms: cloudUniforms,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uSunCol;
      uniform vec3 uSkyCol;
      uniform float uCoverage;
      uniform float uSteps;
      uniform float uNightFactor;
      varying vec3 vWorldDir;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
      }

      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = p * 2.06 + vec3(13.1, 7.7, 5.3);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        if (dir.y < 0.02 || uSteps < 0.5) discard;

        vec3 sunD = normalize(uSunDir);
        float sunDot = max(dot(dir, sunD), 0.0);
        float steps = clamp(uSteps, 2.0, 20.0);

        float transmittance = 1.0;
        vec3 accum = vec3(0.0);
        float distBase = 160.0 / max(dir.y, 0.08);
        distBase = min(distBase, 1400.0);
        float thickness = 95.0 / max(dir.y, 0.12);
        thickness = min(thickness, 360.0);
        float stepLen = thickness / steps;

        vec3 wind = vec3(uTime * 1.4, 0.0, uTime * 0.65);

        for (int i = 0; i < 20; i++) {
          if (float(i) >= steps || transmittance < 0.05) break;
          float t = (float(i) + 0.5) / steps;
          vec3 p = dir * (distBase + t * thickness) * 0.012 + wind * 0.025;
          float d = fbm(p) - (1.0 - uCoverage);
          if (d > 0.0) {
            float density = d * 1.85;
            // Self-shadowing light sample toward sun
            float dSun = fbm(p + sunD * 0.32) - (1.0 - uCoverage);
            float lightEnergy = exp(-max(dSun, 0.0) * 2.6);
            float silver = pow(sunDot, 6.0) * 0.65;

            vec3 litCol = mix(uSkyCol * 0.72, uSunCol * (1.05 + silver), clamp(lightEnergy, 0.15, 1.0));
            litCol *= (1.0 - uNightFactor * 0.68);

            float alpha = 1.0 - exp(-density * stepLen * 0.012);
            accum += transmittance * litCol * alpha;
            transmittance *= (1.0 - alpha);
          }
        }

        // Horizon fade so clouds blend into atmospheric scattering smoothly
        float horizonFade = smoothstep(0.02, 0.22, dir.y);
        float alphaOut = (1.0 - transmittance) * horizonFade * 0.92;
        if (alphaOut < 0.01) discard;
        gl_FragColor = vec4(accum / max(1.0 - transmittance, 0.001), alphaOut);
      }
    `
  });

  const cloudDome = new THREE.Mesh(new THREE.SphereGeometry(1140, 28, 18), cloudMat);
  cloudDome.renderOrder = -950;
  scene.add(cloudDome);
  return { cloudDome, cloudUniforms };
}
