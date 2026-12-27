/**
 * Lights the still life from any lamp position.
 *
 * The textures come from scripts/render-scene.py. The backdrop's shape and the lamp grid
 * are written down in both files and have to match.
 */
export const vertexShader = `#version 300 es
in vec2 corner;
out vec2 point;
void main() {
  point = corner * 0.5 + 0.5;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

export const fragmentShader = `#version 300 es
precision highp float;

uniform sampler2D flatPhoto, albedoMap, surfaceMap, shadowMap;
uniform vec3 eye, frameCorner, frameRight, frameUp;
uniform vec4 crop; // left, bottom, width and height of the visible part of the picture
uniform vec3 lamps[2], lampColors[2], fill;
uniform vec2 scan; // the part of the width, from left to right, that shows the surface map

in vec2 point;
out vec4 color;

const float WALL_Y = 0.95, CURVE = 0.55, DEPTH = 0.35;
const vec2 LAMP_MIN = vec2(-1.0, 0.1), LAMPS = vec2(7.0, 4.0);
const float LAMP_GAP = 0.3, LAMP_HALF = 0.15;
const vec3 LAMP_AIM = vec3(0.0, 0.1, 0.1);

// Reads the shadows of one lamp position and keeps half a pixel away from the next tile.
float shadowTile(vec2 cell, vec2 at) {
  vec2 inset = 0.5 * LAMPS / vec2(textureSize(shadowMap, 0));
  cell.y = LAMPS.y - 1.0 - cell.y;
  return texture(shadowMap, (cell + clamp(at, inset, 1.0 - inset)) / LAMPS).r;
}

float shadowAt(vec2 at, vec3 lamp) {
  vec2 place = clamp((lamp.xz - LAMP_MIN) / LAMP_GAP, vec2(0.0), LAMPS - 1.0);
  vec2 cell = min(floor(place), LAMPS - 2.0), part = place - cell;
  float low = mix(shadowTile(cell, at), shadowTile(cell + vec2(1, 0), at), part.x);
  float high = mix(shadowTile(cell + vec2(0, 1), at), shadowTile(cell + 1.0, at), part.x);
  return mix(low, high, part.y);
}

// Where a view ray meets the backdrop: floor, curve or wall.
void findPaper(vec3 ray, out vec3 position, out vec3 normal) {
  vec2 middle = vec2(WALL_Y - CURVE, CURVE);
  float reach = ray.z < 0.0 ? -eye.z / ray.z : 1e6;
  normal = vec3(0, 0, 1);
  if (eye.y + ray.y * reach > middle.x) {
    reach = (WALL_Y - eye.y) / ray.y;
    normal = vec3(0, -1, 0);
    if (eye.z + ray.z * reach < CURVE) {
      vec2 from = eye.yz - middle;
      float a = dot(ray.yz, ray.yz), b = dot(from, ray.yz), c = dot(from, from) - CURVE * CURVE;
      reach = (-b + sqrt(max(b * b - a * c, 0.0))) / a;
      normal = vec3(0, (middle - eye.yz - ray.yz * reach) / CURVE);
    }
  }
  position = eye + ray * reach;
}

float diffuse(vec3 position, vec3 normal, vec3 lamp) {
  vec3 toLamp = lamp - position;
  float distance2 = dot(toLamp, toLamp);
  vec3 direction = toLamp / sqrt(distance2);
  float facing = 0.12 + 0.88 * max(dot(-direction, normalize(LAMP_AIM - lamp)), 0.0);
  // The lamp is a soft panel, so light wraps a little around edges.
  return max(dot(normal, direction) + 0.1, 0.0) / 1.1 * facing / (distance2 + 0.04);
}

// The mirror image of the square lamp, blurred on rough surfaces.
float reflection(vec3 position, vec3 normal, vec3 ray, float roughness, vec3 lamp) {
  vec3 aim = normalize(LAMP_AIM - lamp), bounce = reflect(ray, normal);
  float toward = dot(bounce, aim);
  if (toward >= 0.0) return 0.0;
  float reach = dot(lamp - position, aim) / toward;
  if (reach <= 0.0) return 0.0;
  vec3 hit = position + bounce * reach - lamp;
  vec3 side = normalize(cross(aim, vec3(0, 0, 1)));
  vec2 off = abs(vec2(dot(hit, side), dot(hit, cross(side, aim))));
  float blur = 0.02 + 1.6 * roughness * roughness * reach;
  vec2 edge = 1.0 - smoothstep(LAMP_HALF - blur, LAMP_HALF + blur, off);
  float spread = LAMP_HALF / (LAMP_HALF + blur);
  float fresnel = 0.04 + 0.96 * pow(1.0 - max(dot(-ray, normal), 0.0), 5.0);
  return fresnel * edge.x * edge.y * spread * spread * 3.14159 / (4.0 * LAMP_HALF * LAMP_HALF);
}

// Khronos PBR Neutral: tames highlights and leaves product colors as they are.
vec3 toneMap(vec3 c) {
  float low = min(c.r, min(c.g, c.b));
  c -= low < 0.08 ? low - 6.25 * low * low : 0.04;
  float peak = max(c.r, max(c.g, c.b));
  if (peak < 0.76) return c;
  float top = 1.0 - 0.0576 / (peak - 0.52);
  return mix(c * top / peak, vec3(top), 1.0 - 1.0 / (0.15 * (peak - top) + 1.0));
}

vec3 toScreen(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

void main() {
  vec2 at = crop.xy + point * crop.zw;
  vec2 inside = clamp(at, 0.0, 1.0);
  vec3 ray = normalize(frameCorner + frameRight * at.x + frameUp * at.y);
  // Above the picture only backdrop is left. Blurring it there avoids streaks. A small canvas
  // already reads smaller, softer versions of the picture, so it needs less extra blur.
  float softness = log2(max(dFdx(at.x) * float(textureSize(flatPhoto, 0).x), 1.0));
  float blur = clamp((at.y - 0.88) * 50.0, 0.0, max(6.0 - softness, 0.0));
  vec4 photo = texture(flatPhoto, inside, blur), albedo = texture(albedoMap, inside, blur);

  vec3 paper, paperNormal;
  findPaper(ray, paper, paperNormal);
  vec3 position = paper, normal = paperNormal;
  vec2 shadowPoint = inside;

  float object = clamp(albedo.a * 4.0 - 3.0, 0.0, 1.0);
  float roughness = clamp(photo.a * 4.0 - 3.0, 0.0, 1.0);
  if (object > 0.0) {
    vec3 surface = texture(surfaceMap, inside).rgb * 2.0 - 1.0;
    normal = normalize(vec3(surface.r, -sqrt(max(1.0 - dot(surface.rg, surface.rg), 0.0)), surface.g));
    position = eye + ray * (surface.b * DEPTH - eye.y) / ray.y;
    // Shadows are stored small. Near an outline, read them a little further inside the object.
    shadowPoint -= normal.xz * object * 0.004;
  }

  vec3 result = photo.rgb * fill;
  for (int i = 0; i < 2; i++) {
    if (lampColors[i] == vec3(0.0)) continue;
    float light = diffuse(paper, paperNormal, lamps[i]), shine = 0.0;
    if (object > 0.0) {
      light = mix(light, diffuse(position, normal, lamps[i]), object);
      shine = reflection(position, normal, ray, roughness, lamps[i]) * object;
    }
    float shadow = shadowAt(shadowPoint, lamps[i]);
    result += (albedo.rgb * light * shadow + shine * mix(0.15, 1.0, shadow)) * lampColors[i];
  }
  vec3 shown = toScreen(toneMap(result));

  if (point.x > scan.x && point.x < scan.y) {
    vec3 facing = mix(paperNormal, normal, object);
    shown = vec3(facing.x, facing.z, -facing.y) * 0.5 + 0.5;
  }
  // A bright line on each moving edge of the scan.
  vec2 edge = (1.0 - smoothstep(0.0, 0.004, abs(point.x - scan))) * step(0.001, scan) * step(scan, vec2(0.999));
  shown = mix(shown, vec3(1.0), max(edge.x, edge.y));

  // A little noise hides steps in the smooth backdrop.
  float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
  color = vec4(shown + noise / 255.0, 1.0);
}`;
