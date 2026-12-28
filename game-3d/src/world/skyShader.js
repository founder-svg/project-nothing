// Physically Inspired Rayleigh + Mie Atmospheric Scattering Sky Dome

export function createAtmosphericSky(scene, p0) {
  const skyUniforms = {
    uZenith: { value: new THREE.Color(p0.zenith) },
    uHorizon: { value: new THREE.Color(p0.horizon) },
    uSunCol: { value: new THREE.Color(p0.sunCol) },
    uSunDir: { value: new THREE.Vector3(...p0.sunDir).normalize() },
    uTurbidity: { value: 1.0 },
    uNightFactor: { value: 0.2 }
  };

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uSunCol;
      uniform vec3 uSunDir;
      uniform float uTurbidity;
      uniform float uNightFactor;
      varying vec3 vWorldDir;

      const float PI = 3.14159265;

      // Cornette-Shanks Mie phase function
      float miePhase(float cosTheta, float g) {
        float g2 = g * g;
        float num = 3.0 * (1.0 - g2) * (1.0 + cosTheta * cosTheta);
        float den = 2.0 * (2.0 + g2) * pow(max(1.0 + g2 - 2.0 * g * cosTheta, 0.001), 1.5);
        return num / (4.0 * PI * den);
      }

      // Rayleigh phase function
      float rayleighPhase(float cosTheta) {
        return (3.0 / (16.0 * PI)) * (1.0 + cosTheta * cosTheta);
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        vec3 sunD = normalize(uSunDir);
        float y = clamp(dir.y, 0.0, 1.0);
        float cosTheta = dot(dir, sunD);

        // Optical depth approximation (thicker scattering near horizon)
        float airMass = 1.0 / (y + 0.11);
        float rayleighFactor = exp(-y * 2.4);

        vec3 rayleighCol = mix(uHorizon, uZenith, pow(y, 0.52));
        rayleighCol *= 0.88 + 0.22 * rayleighPhase(cosTheta);

        // Mie forward scattering haze & golden sun aureole
        float mie = miePhase(cosTheta, 0.76) * (0.45 + 0.55 * uTurbidity);
        float horizonGlow = pow(1.0 - y, 3.2) * (0.35 + 0.45 * max(cosTheta, 0.0));
        vec3 mieCol = uSunCol * (mie * 1.15 + horizonGlow * 0.55) * (1.0 - uNightFactor * 0.72);

        // Crisp solar disk
        float sunDisk = smoothstep(0.9992, 0.99985, cosTheta) * (1.0 - uNightFactor * 0.85);
        vec3 col = rayleighCol + mieCol + uSunCol * sunDisk * 2.4;

        // Subtle starfield glint at night near zenith
        if (uNightFactor > 0.35 && y > 0.12) {
          float star = fract(sin(dot(floor(dir * 420.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
          col += vec3(0.85, 0.9, 1.0) * step(0.9965, star) * (uNightFactor - 0.35) * y * 1.3;
        }

        // Below-horizon atmospheric ground bounce
        if (dir.y < 0.0) {
          col = mix(uHorizon * 0.65, uHorizon * 0.28, clamp(-dir.y * 4.0, 0.0, 1.0));
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 20), skyMat);
  skyDome.renderOrder = -1000;
  scene.add(skyDome);
  return { skyDome, skyUniforms };
}
