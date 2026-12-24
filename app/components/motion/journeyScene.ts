/** Shots and shader for JourneyBackground. Photos are public domain / CC0 (sources in public/journey/CREDITS.md). */

export interface Frame {
  /** File in public/journey. */
  src: string;
  /** Where the camera heads, as a fraction of the picture (y from the top). */
  aim: [number, number];
  /** 1: a view with a horizon, the ground rushes past below. 0: everything opens out from the aim. */
  ground: number;
  /** Tone curve: above 1 darkens a bright picture, below 1 lifts a dark one. */
  gamma: number;
  /** How much gold the highlights carry. */
  gold: number;
  /** Dark theme: how far a messy sky is replaced by a clean one, 0 to 1. Keep low where towers stand tall. */
  sky?: number;
}
export interface Shot { dark: Frame; light: Frame }

/**
 * Evenly spaced along the journey, first to last. Each theme has its own film: cities at night in the
 * dark, the same kind of wide views by day in the light. Close-ups look oversized behind a page.
 */
export const SHOTS: Shot[] = [
  {
    dark: { src: 'city-night', aim: [0.62, 0.44], ground: 1, gamma: 0.95, gold: 1, sky: 1 },
    light: { src: 'city-day', aim: [0.62, 0.44], ground: 1, gamma: 0.75, gold: 0.4 },
  },
  {
    dark: { src: 'frankfurt-night', aim: [0.49, 0.6], ground: 1, gamma: 0.85, gold: 1, sky: 0.12 },
    light: { src: 'frankfurt', aim: [0.52, 0.62], ground: 1, gamma: 0.7, gold: 0.4 },
  },
  {
    dark: { src: 'coins', aim: [0.77, 0.6], ground: 0, gamma: 2.4, gold: 0 },
    light: { src: 'coins', aim: [0.77, 0.6], ground: 0, gamma: 1.3, gold: 0 },
  },
  {
    dark: { src: 'newyork', aim: [0.54, 0.42], ground: 1, gamma: 1, gold: 0.5, sky: 0.3 },
    light: { src: 'newyork', aim: [0.54, 0.42], ground: 1, gamma: 0.6, gold: 1 },
  },
  {
    dark: { src: 'dubai-night', aim: [0.55, 0.6], ground: 1, gamma: 0.75, gold: 1 },
    light: { src: 'harbour', aim: [0.55, 0.62], ground: 1, gamma: 0.75, gold: 0.4 },
  },
];

/** How visible the photos are over the page colour: 0 hidden, 1 full. */
const PHOTO_OPACITY = { light: 1, dark: 0.95 };

export const VERT = 'attribute vec2 a;varying vec2 vN;void main(){vN=a;gl_Position=vec4(a,0.,1.);}';

export const FRAG = `
precision highp float;
varying vec2 vN;
uniform sampler2D uA, uB;
uniform vec4 uAimA, uAimB;   // aim x, y, ground, distance travelled
uniform vec4 uToneA, uToneB; // gamma, gold, sky
uniform float uAspect, uOpen, uDark, uSpeed, uText, uPhone, uTime;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

// Fills the screen with a 16:9 picture, keeping the aim in view on narrow screens.
vec2 cover(vec2 n, vec2 aim){
  vec2 span = vec2(min(1., uAspect * .5625), min(1., 1.7778 / uAspect));
  vec2 mid = clamp(mix(vec2(.5), aim, step(uAspect, 1.2)), span * .5, 1. - span * .5);
  return mid + n * vec2(.5, -.5) * span;
}
// A camera move, not a zoom: what is near spreads faster than what is far.
vec2 fly(vec2 uv, vec4 a, float z){
  vec2 d = uv - a.xy;
  float near = smoothstep(0., .8, mix(length(d), max(d.y, 0.) * 1.35, a.z));
  return a.xy + d / exp(z * (.6 + .16 * near));
}
vec3 view(sampler2D t, vec4 a, float jitter, out float y){
  vec2 uv = cover(vN, a.xy);
  y = fly(uv, a, a.w).y - a.y;
  // Blur follows the direction of travel and fades as the scroll settles.
  vec3 sum = vec3(0.);
  for (int i = 0; i < 6; i++) sum += texture2D(t, fly(uv, a, max(0., a.w - uSpeed * (float(i) + jitter) / 6.))).rgb;
  return sum / 6.;
}
// Every photo is regraded to the brand's ink, teal and gold so the set reads as one film.
// y is the height in the photo below the horizon, ground is 1 for views that have one.
vec3 grade(vec3 c, vec4 tone, float y, float ground){
  float l = dot(c, vec3(.2126, .7152, .0722));
  float sky = ground * tone.z * smoothstep(-.01, -.12, y);
  float d = pow(l, tone.x);
  vec3 dark = mix(vec3(.008, .055, .068), vec3(.055, .30, .30), smoothstep(0., .75, d));
  dark = mix(dark, vec3(.78, .61, .32), smoothstep(.36, .95, d) * tone.y * .85 * (1. - sky));
  dark = mix(dark, c * vec3(.42, .5, .46), .22 * (1. - sky));
  // Views get a clean sky that brightens to the horizon, and a foreground that falls away into the page.
  dark = mix(dark, mix(vec3(.012, .075, .09), vec3(.05, .235, .24), smoothstep(-.46, -.02, y)), sky * .82);
  dark = mix(dark, vec3(.012, .07, .085), ground * smoothstep(.18, .6, y) * .75);
  // Daylight: teal shadows, near-white highlights, and the photo's own warmth kept as gold.
  vec3 light = mix(vec3(.29, .55, .545), vec3(.965, .985, .975), smoothstep(0., .9, d));
  // Studio shots on a white wall: tint the wall and lift the shadows, so they sit back like the views.
  light = mix(mix(vec3(.60, .77, .76), vec3(.865, .935, .925), smoothstep(.05, .85, d)), light, ground);
  light += max(c.r - c.b, 0.) * tone.y * vec3(.26, .06, -.24);
  light = mix(light, vec3(.955, .982, .977), ground * smoothstep(.12, .6, y) * .6);
  return mix(light, dark, uDark);
}
void main(){
  float jitter = hash(gl_FragCoord.xy * .713 + fract(uTime));
  // The next scene opens out of the point the camera is heading for, and has reached every corner at 1.
  vec2 aim = cover(vN, uAimA.xy) - uAimA.xy;
  float open = smoothstep(0., 1., uOpen * 2.9 - length(aim * vec2(1.7778, 1.)) * .9);
  vec3 col = vec3(0.);
  float y;
  if (open < 1.) { vec3 c = view(uA, uAimA, jitter, y); col += grade(c, uToneA, y, uAimA.z) * (1. - open); }
  if (open > 0.) { vec3 c = view(uB, uAimB, jitter, y); col += grade(c, uToneB, y, uAimB.z) * open; }

  // Calm the picture a little where text sits (globals.css also strengthens small text): left in split sections, the middle in centred ones.
  float side = uText * smoothstep(.4, -.1, vN.x);
  float middle = (1. - uText) * smoothstep(1.15, .35, abs(vN.x));
  float calm = max(max(side, middle), uPhone);
  col = mix(col, mix(vec3(.925, .968, .96), vec3(.016, .10, .115), uDark), 1. - (.9 - mix(.34, .3, uDark) * calm) * mix(${PHOTO_OPACITY.light.toFixed(2)}, ${PHOTO_OPACITY.dark.toFixed(2)}, uDark));
  // Settle the edges into the page: under the navbar and towards the corners.
  float edge = smoothstep(.55, 1.5, length(vN * vec2(.8, 1.)));
  col = mix(col, mix(vec3(.94, .975, .97), vec3(.012, .07, .085), uDark), edge * .5);
  gl_FragColor = vec4(col + (jitter - .5) / 110., 1.);
}`;
