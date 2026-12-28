// Unified Post-Processing Pipeline: Velocity Motion Blur + Filmic Color Grading + Soft Bloom
// Renders into an offscreen WebGLRenderTarget BEFORE HTML HUD so all UI/minimap/text stays razor-sharp.

export function createPostProcessor(renderer, scene, camera) {
  const gl = renderer.getContext();
  const supportsDepthTex = Boolean(
    renderer.capabilities.isWebGL2 ||
    (gl && (gl.getExtension("WEBGL_depth_texture") || gl.getExtension("WEBKIT_WEBGL_depth_texture")))
  );

  let width = Math.max(2, window.innerWidth);
  let height = Math.max(2, window.innerHeight);

  const rtParams = {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat
  };
  let rt = new THREE.WebGLRenderTarget(width, height, rtParams);
  if (supportsDepthTex) {
    rt.depthTexture = new THREE.DepthTexture(width, height);
    rt.depthTexture.type = THREE.UnsignedShortType;
  }

  const prevViewProj = new THREE.Matrix4();
  const currViewProj = new THREE.Matrix4();
  const invViewProj = new THREE.Matrix4();
  let hasPrev = false;

  const uniforms = {
    tDiffuse: { value: rt.texture },
    tDepth: { value: rt.depthTexture || null },
    uHasDepth: { value: supportsDepthTex ? 1.0 : 0.0 },
    uTexelSize: { value: new THREE.Vector2(1 / width, 1 / height) },
    uPrevViewProj: { value: prevViewProj },
    uInvViewProj: { value: invViewProj },
    uBlurStrength: { value: 0.35 },
    uBlurSamples: { value: 5 },
    uMotionEnabled: { value: 1.0 },
    uGradingEnabled: { value: 1.0 },
    uBloomStrength: { value: 0.22 },
    uExposure: { value: 1.04 },
    uContrast: { value: 1.08 },
    uSaturation: { value: 1.06 },
    uWarmth: { value: 0.03 }
  };

  const quadScene = new THREE.Scene();
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadMat = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      uniform sampler2D tDepth;
      uniform float uHasDepth;
      uniform vec2 uTexelSize;
      uniform mat4 uPrevViewProj;
      uniform mat4 uInvViewProj;
      uniform float uBlurStrength;
      uniform float uBlurSamples;
      uniform float uMotionEnabled;
      uniform float uGradingEnabled;
      uniform float uBloomStrength;
      uniform float uExposure;
      uniform float uContrast;
      uniform float uSaturation;
      uniform float uWarmth;
      varying vec2 vUv;

      vec3 acesFilmic(vec3 x) {
        float a = 2.51;
        float b = 0.03;
        float c = 2.43;
        float d = 0.59;
        float e = 0.14;
        return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
      }

      void main() {
        vec3 col = texture2D(tDiffuse, vUv).rgb;

        // 1. Velocity-based Camera/Vehicle Motion Blur
        if (uMotionEnabled > 0.5 && uHasDepth > 0.5 && uBlurStrength > 0.005) {
          float z = texture2D(tDepth, vUv).r;
          vec4 ndc = vec4(vUv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0);
          vec4 worldPos = uInvViewProj * ndc;
          worldPos /= max(worldPos.w, 0.0001);
          vec4 prevClip = uPrevViewProj * worldPos;
          vec2 prevUv = (prevClip.xy / max(prevClip.w, 0.0001)) * 0.5 + 0.5;
          vec2 vel = (vUv - prevUv) * uBlurStrength;
          // Clamp max blur so high-speed driving stays readable
          float maxVel = 0.018;
          float len = length(vel);
          if (len > maxVel) vel *= maxVel / len;
          if (len > 0.0006) {
            int samples = int(clamp(uBlurSamples, 2.0, 8.0));
            vec3 acc = col;
            for (int i = 1; i < 8; i++) {
              if (i >= samples) break;
              float f = (float(i) / float(samples - 1)) - 0.5;
              acc += texture2D(tDiffuse, clamp(vUv + vel * f, 0.001, 0.999)).rgb;
            }
            col = acc / float(samples);
          }
        }

        // 2. Subtle Highlight Bloom + Cinematic Color Grading
        if (uGradingEnabled > 0.5) {
          if (uBloomStrength > 0.01) {
            vec2 off = uTexelSize * 3.0;
            vec3 b = (
              texture2D(tDiffuse, vUv + vec2(off.x, 0.0)).rgb +
              texture2D(tDiffuse, vUv - vec2(off.x, 0.0)).rgb +
              texture2D(tDiffuse, vUv + vec2(0.0, off.y)).rgb +
              texture2D(tDiffuse, vUv - vec2(0.0, off.y)).rgb
            ) * 0.25;
            float lumB = dot(b, vec3(0.2126, 0.7152, 0.0722));
            col += max(b - 0.72, 0.0) * smoothstep(0.65, 1.0, lumB) * uBloomStrength;
          }

          col *= uExposure;
          // Warm/cool white balance shift
          col.r *= (1.0 + uWarmth);
          col.b *= (1.0 - uWarmth * 0.85);

          // Filmic contrast + saturation
          col = (col - 0.5) * uContrast + 0.5;
          float luma = dot(max(col, 0.0), vec3(0.2126, 0.7152, 0.0722));
          col = mix(vec3(luma), col, uSaturation);
          col = acesFilmic(max(col, 0.0));

          // Gentle cinematic vignette
          vec2 d = vUv - 0.5;
          col *= 1.0 - dot(d, d) * 0.18;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), quadMat);
  quadScene.add(quad);

  function setSize(w, h) {
    width = Math.max(2, Math.floor(w));
    height = Math.max(2, Math.floor(h));
    rt.setSize(width, height);
    uniforms.uTexelSize.value.set(1 / width, 1 / height);
  }

  function render({ speedRatio = 0, motionBlur = true, colorGrading = true, blurSamples = 5, bloomStrength = 0.22, warmth = 0.03, exposure = 1.04 } = {}) {
    if (!colorGrading && !motionBlur) {
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
      hasPrev = false;
      return;
    }

    camera.updateMatrixWorld();
    currViewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    invViewProj.copy(currViewProj).invert();
    if (!hasPrev) {
      prevViewProj.copy(currViewProj);
      hasPrev = true;
    }

    uniforms.uMotionEnabled.value = motionBlur ? 1.0 : 0.0;
    uniforms.uGradingEnabled.value = colorGrading ? 1.0 : 0.0;
    uniforms.uBlurStrength.value = 0.12 + Math.min(1.0, speedRatio) * 0.42;
    uniforms.uBlurSamples.value = blurSamples;
    uniforms.uBloomStrength.value = bloomStrength;
    uniforms.uWarmth.value = warmth;
    uniforms.uExposure.value = exposure;

    renderer.setRenderTarget(rt);
    renderer.clear();
    renderer.render(scene, camera);

    renderer.setRenderTarget(null);
    renderer.render(quadScene, quadCam);

    prevViewProj.copy(currViewProj);
  }

  function dispose() {
    rt.dispose();
    quadMat.dispose();
    quad.geometry.dispose();
  }

  return { setSize, render, dispose, uniforms };
}
