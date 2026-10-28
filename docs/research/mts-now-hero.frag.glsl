// Extraído tal cual del bundle público de mts.now (main-wRlRsZ98.js), 2026-10-27.
// Referencia de ingeniería inversa; no copiar a producción sin adaptarlo.
precision highp float;

uniform vec2  uRes;
uniform float uTime;
uniform float uScroll; // 0 at top of page -> 1 once the hero is scrolled past
uniform float uLight;  // 0 dark theme -> 1 light theme

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(17.3, 9.1);
    a *= 0.5;
  }
  return v;
}

/* Ordered-dither thresholds (Bayer 8x8 built from the 2x2 base). */
float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

void main() {
  vec2 pc = gl_FragCoord.xy;
  vec2 q = (pc - 0.5 * uRes) / uRes.y;

  float sc = smoothstep(0.0, 1.0, uScroll);
  float t = uTime * 0.14;

  /* Scroll pushes the camera into the crystal. */
  q *= mix(1.18, 0.72, sc);
  q = rot(t * 0.22 + sc * 0.5) * q;

  float r = length(q);
  float ang = atan(q.y, q.x);

  /* Angular shards: cosine lobes warped by fbm so the star reads as
     broken crystal, not a clean flower. Three layered frequencies. */
  float warp = fbm(q * 2.6 + t) * 2.4;
  float f = 0.0;
  f = max(f, pow(abs(cos(ang * 3.0 + warp        + t * 0.7)), 7.0) * exp(-r * 2.1));
  f = max(f, pow(abs(cos(ang * 7.0 - warp * 1.4  - t * 0.4)), 9.0) * exp(-r * 3.0));
  f = max(f, pow(abs(cos(ang * 13.0 + warp * 0.7 + t * 1.1)), 14.0) * exp(-r * 4.2));

  /* Core bloom + drifting haze around the whole figure. */
  f += exp(-r * 5.0) * 0.55;
  f += fbm(q * 3.0 - t * 0.5) * 0.13 * exp(-r * 1.1);

  /* Scroll dissolve: thin the field and eat it with fine noise — but only
     partway, so the dither keeps breathing under the UI further down. */
  f *= 1.0 - sc * 0.45;
  f -= sc * fbm(q * 26.0 + t) * 0.3;
  f = clamp(f, 0.0, 1.0);

  /* Ordered dither: quantize the field through the Bayer threshold. */
  float levels = 5.0;
  float d = bayer8(pc) - 0.5;
  float fq = clamp(floor(f * levels + d) / (levels - 1.0), 0.0, 1.0);

  /* Palette, dark <-> light theme. Dark: near-black -> deep teal ->
     terminal cyan -> hot white. Light: paper -> sage -> ink teal -> ink. */
  vec3 c0 = mix(vec3(0.020, 0.027, 0.035), vec3(0.949, 0.937, 0.902), uLight);
  vec3 c1 = mix(vec3(0.055, 0.250, 0.290), vec3(0.690, 0.760, 0.740), uLight);
  vec3 c2 = mix(vec3(0.176, 0.910, 0.933), vec3(0.031, 0.435, 0.541), uLight);
  vec3 c3 = mix(vec3(0.930, 0.990, 0.980), vec3(0.094, 0.086, 0.067), uLight);

  vec3 col = c0;
  col = mix(col, c1, smoothstep(0.02, 0.40, fq));
  col = mix(col, c2, smoothstep(0.34, 0.78, fq));
  col = mix(col, c3, smoothstep(0.82, 0.99, fq));

  /* Faint 2px vertical raster, EON-style. */
  col *= mix(1.0, mix(0.86, 1.0, step(0.5, fract(pc.x * 0.5))), 1.0 - uLight * 0.5);

  /* Dim toward the base color under the content area, but never fully —
     the field stays visible through the translucent UI ground. */
  col = mix(col, c0, 0.5 * smoothstep(0.5, 0.95, sc));

  gl_FragColor = vec4(col, 1.0);
}

