// ---------- Ambient / formation particle shaders ----------

export const particleVertex = /* glsl */ `
  precision highp float;

  attribute vec3 aTarget;
  attribute float aScale;
  attribute float aRandom;

  uniform float uTime;
  uniform float uFormation;   // 0 = scattered, 1 = formed
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3  uPointer;

  varying float vAlpha;
  varying float vRandom;

  void main() {
    vRandom = aRandom;

    // organic drift applied to the formed position
    vec3 drift = vec3(
      sin(uTime * 0.35 + aRandom * 6.2831) * 0.14,
      cos(uTime * 0.28 + aRandom * 5.1)   * 0.14,
      sin(uTime * 0.31 + aRandom * 4.4)   * 0.14
    );

    vec3 formed = aTarget + drift * uFormation;
    vec3 pos = mix(position, formed, uFormation);

    // gentle pointer influence once formed
    vec3 toPointer = uPointer - pos;
    float d = length(toPointer);
    pos += normalize(toPointer + 0.0001) * (0.35 / (d + 1.5)) * uFormation;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    float size = uSize * aScale * (1.0 / -mv.z);
    gl_PointSize = size * uPixelRatio;

    // fade during formation: scattered particles are dimmer
    float base = mix(0.15, 1.0, uFormation);
    vAlpha = base * (0.45 + 0.55 * aRandom);
  }
`;

export const particleFragment = /* glsl */ `
  precision highp float;

  uniform vec3 uColor;
  uniform float uOpacity;

  varying float vAlpha;
  varying float vRandom;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // soft core + glow
    float core = smoothstep(0.5, 0.0, d);
    float glow = pow(core, 2.2);

    vec3 col = uColor * (0.75 + 0.5 * vRandom);
    float a = glow * vAlpha * uOpacity;

    gl_FragColor = vec4(col, a);
  }
`;

// ---------- Solid structure material (simple stylised PBR-ish) ----------

export const structureVertex = /* glsl */ `
  precision highp float;

  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vWorld;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = viewMatrix * world;
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

export const structureFragment = /* glsl */ `
  precision highp float;

  uniform vec3  uColorA;
  uniform vec3  uColorB;
  uniform float uReveal;   // 0 -> hidden, 1 -> fully lit
  uniform float uTime;

  varying vec3 vNormal;
  varying vec3 vView;
  varying vec3 vWorld;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vView);

    vec3 lightDir = normalize(vec3(0.4, 0.9, 0.6));
    float diff = max(dot(N, lightDir), 0.0);
    float rim  = pow(1.0 - max(dot(N, V), 0.0), 2.4);

    vec3 base = mix(uColorA, uColorB, diff);
    vec3 col  = base * (0.25 + 0.85 * diff) + rim * vec3(0.55, 0.7, 0.9) * 0.9;

    // subtle scan shimmer
    float shimmer = 0.5 + 0.5 * sin(vWorld.y * 6.0 + uTime * 1.4);
    col += shimmer * 0.03;

    float alpha = clamp(uReveal, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha * 0.92);
  }
`;

// ---------- Haze / vignette background plane ----------

export const hazeVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const hazeFragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uTop;
  uniform vec3 uBottom;

  void main() {
    vec2 uv = vUv;
    float v = smoothstep(0.0, 1.0, uv.y);
    vec3 col = mix(uBottom, uTop, v);

    // soft moving bloom near center
    vec2 c = uv - vec2(0.5, 0.55);
    float glow = exp(-dot(c, c) * 6.0);
    col += glow * vec3(0.06, 0.1, 0.15);

    gl_FragColor = vec4(col, 1.0);
  }
`;
