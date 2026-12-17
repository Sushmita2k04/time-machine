/**
 * Black hole shader: traces a light ray for every pixel through curved spacetime.
 *
 * Units: the Schwarzschild radius (event horizon) is 1. The black hole sits at the origin and the
 * accretion disk lies flat in the y = 0 plane.
 *
 * Each ray starts at the camera and steps forward. Gravity pulls it toward the centre with the
 * acceleration of a light ray around a Schwarzschild black hole:
 *     a = −1.5 · h² · p / |p|⁵      (h = |p × v|, which stays constant along the ray)
 * A ray that falls inside r = 1 is swallowed (black). A ray that crosses the disk plane picks up the
 * disk's glow. A ray that escapes shows the stars behind, which is why the stars look bent near the edge.
 *
 * The disk is brighter on the side moving toward you (relativistic beaming) and redder close to the
 * horizon (gravitational redshift).
 */

export const vertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  // The quad already covers the screen from -1 to 1, so no camera transform is needed.
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`

export const fragmentShader = /* glsl */ `
precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform vec3 uCamPos;
uniform mat4 uCamWorld;
uniform mat4 uProjInv;
uniform float uDiskInner;
uniform float uDiskOuter;
uniform float uExposure;

// MAX_STEPS, STEP_SCALE and OCTAVES come in as defines, set by the quality tier.

#define TAU 6.28318530718

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float hash13(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}

// Value noise that repeats every "period" cells along x, so the disk pattern has no seam all the way round.
float periodicNoise(vec2 p, float period) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float x0 = mod(i.x, period);
  float x1 = mod(i.x + 1.0, period);
  float a = hash12(vec2(x0, i.y));
  float b = hash12(vec2(x1, i.y));
  float c = hash12(vec2(x0, i.y + 1.0));
  float d = hash12(vec2(x1, i.y + 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float periodicFbm(vec2 p, float period) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < OCTAVES; i++) {
    value += amplitude * periodicNoise(p, period);
    p *= 2.0;
    period *= 2.0;
    amplitude *= 0.5;
  }
  return value;
}

vec3 starField(vec3 dir) {
  vec3 color = vec3(0.0);
  for (int layer = 0; layer < 3; layer++) {
    float scale = 70.0 + float(layer) * 60.0;
    vec3 p = dir * scale;
    vec3 id = floor(p);
    float h = hash13(id + float(layer) * 17.0);
    if (h > 0.986) {
      vec3 jitter = vec3(hash13(id + 1.0), hash13(id + 2.0), hash13(id + 3.0)) - 0.5;
      float dist = length(fract(p) - 0.5 - jitter * 0.6);
      float glow = smoothstep(0.13, 0.0, dist) * (h - 0.986) / 0.014;
      vec3 tint = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.85, 0.7), hash13(id + 5.0));
      color += glow * tint * 1.6;
    }
  }
  return color;
}

// Disk colour from cool (deep red) to hot (blue-white).
vec3 diskColor(float heat) {
  vec3 c1 = vec3(0.45, 0.06, 0.02);
  vec3 c2 = vec3(1.0, 0.42, 0.1);
  vec3 c3 = vec3(1.0, 0.84, 0.58);
  vec3 c4 = vec3(0.82, 0.9, 1.0);
  heat = clamp(heat, 0.0, 1.0);
  if (heat < 0.33) return mix(c1, c2, heat / 0.33);
  if (heat < 0.66) return mix(c2, c3, (heat - 0.33) / 0.33);
  return mix(c3, c4, (heat - 0.66) / 0.34);
}

// Light and opacity of the disk where a ray hits it. rayDir is the ray's direction at the hit.
vec4 diskSample(vec3 hit, vec3 rayDir) {
  float r = length(hit.xz);
  if (r < uDiskInner || r > uDiskOuter) return vec4(0.0);

  // Gas closer in goes round faster (like planets), so the pattern swirls.
  float omega = 1.4 / pow(r, 1.5);
  float turn = fract((atan(hit.z, hit.x) - uTime * omega) / TAU);
  float density = periodicFbm(vec2(turn * 24.0, r * 2.2), 24.0);
  density = smoothstep(0.25, 0.85, density);

  float edge = smoothstep(uDiskInner, uDiskInner + 0.6, r) * smoothstep(uDiskOuter, uDiskOuter - 4.0, r);

  // Relativistic beaming: gas moving toward the camera looks brighter and bluer.
  float speed = min(sqrt(0.5 / r), 0.7);
  vec3 velocity = speed * vec3(-hit.z, 0.0, hit.x) / r;
  vec3 toCamera = -rayDir;
  float gamma = 1.0 / sqrt(1.0 - speed * speed);
  float doppler = 1.0 / (gamma * (1.0 - dot(velocity, toCamera)));
  // Gravitational redshift: light climbing out of the well loses energy.
  doppler *= sqrt(1.0 - 1.0 / r);

  float heat = pow(uDiskInner / r, 0.9) + (doppler - 1.0) * 0.6;
  // Total brightness scales with the Doppler factor to the 4th power.
  float brightness = (0.35 + 1.6 * density) * pow(uDiskInner / r, 1.6) * pow(doppler, 4.0) * 1.1;
  float alpha = clamp((0.25 + density) * edge, 0.0, 1.0);
  return vec4(diskColor(heat) * brightness * edge, alpha);
}

void main() {
  // Ray from the camera through this pixel.
  vec2 ndc = vUv * 2.0 - 1.0;
  vec4 viewPoint = uProjInv * vec4(ndc, 1.0, 1.0);
  vec3 rayDir = normalize(mat3(uCamWorld) * (viewPoint.xyz / viewPoint.w));

  vec3 pos = uCamPos;
  vec3 vel = rayDir;
  vec3 hv = cross(pos, vel);
  float h2 = dot(hv, hv);
  float escapeRadius = max(length(uCamPos) * 1.3, 30.0);

  vec3 color = vec3(0.0);
  float alpha = 0.0;
  bool escaped = false;

  for (int i = 0; i < MAX_STEPS; i++) {
    float r2 = dot(pos, pos);
    float r = sqrt(r2);
    // Small steps near the black hole where light bends hard, big steps far away. The (r - 0.9) term
    // shrinks steps further near the photon ring (r = 1.5), where rays can loop round before escaping.
    float dt = STEP_SCALE * clamp(0.06 * r * (r - 0.9), 0.012, 2.0);
    vec3 previous = pos;
    // r⁵ written as r² · r² · r, which is much cheaper than pow() on a GPU.
    vel += -1.5 * h2 * pos / (r2 * r2 * r) * dt;
    pos += vel * dt;

    if (dot(pos, pos) < 1.0) {
      alpha = 1.0; // swallowed by the event horizon
      break;
    }

    if (previous.y * pos.y < 0.0) {
      vec3 hit = mix(previous, pos, previous.y / (previous.y - pos.y));
      vec4 disk = diskSample(hit, normalize(vel));
      color += (1.0 - alpha) * disk.rgb * disk.a;
      alpha += (1.0 - alpha) * disk.a;
      if (alpha > 0.98) break;
    }

    if (r > escapeRadius && dot(pos, vel) > 0.0) {
      escaped = true;
      break;
    }
  }

  if (escaped) {
    color += (1.0 - alpha) * starField(normalize(vel));
  }

  // Soft exposure curve so the bright inner disk doesn't clip to flat white.
  color = vec3(1.0) - exp(-color * uExposure);
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`
