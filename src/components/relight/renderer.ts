import camera from "./camera.json" with { type: "json" };
import { fragmentShader, vertexShader } from "./shader";

type Vec3 = [number, number, number];

export type Lighting = {
  /** Where the lamp stands, in meters: left to right, and height above the floor. */
  lamp: { x: number; z: number };
  lampColor: Vec3;
  /** Even light in the room. */
  fill: Vec3;
};

/** How far in front of the set the lamp hangs, and how far it can move. */
const LAMP_Y = -0.5;
const LAMP_RANGE = { x: [-1, 0.8], z: [0.1, 1] } as const;

const PICTURE_ASPECT = 16 / 9;

const clamp = (value: number, [min, max]: readonly [number, number]) =>
  Math.min(Math.max(value, min), max);

/** The studio with the house lights down (dark theme) and up (light theme). */
export const LOOKS: Record<"dark" | "light", Pick<Lighting, "lampColor" | "fill">> = {
  dark: { lampColor: [0.74, 0.65, 0.55], fill: [0.035, 0.04, 0.055] },
  light: { lampColor: [0.42, 0.39, 0.35], fill: [0.9, 0.9, 0.92] },
};

/** Where the lamp stands on the still images, and before anyone moves it. */
export const REST = { x: -0.42, z: 0.72 };

/** The visible part of the picture. Above a height of 1, only backdrop follows. */
export type Crop = { left: number; bottom: number; width: number; height: number };

/**
 * Wide screens see the whole picture. Narrow screens zoom in on the objects, and the backdrop
 * continues above the picture. The `still` class in globals.css repeats these numbers.
 */
export function cropFor(width: number, height: number): Crop {
  const aspect = width / height;
  const visible = 1 / Math.max(1, 0.656 + 0.55 / aspect);
  const tall = (visible * PICTURE_ASPECT) / aspect;
  return {
    left: 1 - visible,
    bottom: Math.max(0, 1 - tall) * 0.3,
    width: visible,
    height: tall,
  };
}

/** Turns a point on the canvas (0 to 1, from the bottom left) into a lamp position. */
export function lampAt(point: { x: number; y: number }, crop: Crop) {
  const u = crop.left + point.x * crop.width;
  const v = crop.bottom + point.y * crop.height;
  const ray = camera.corner.map((c, i) => c + camera.right[i] * u + camera.up[i] * v);
  const reach = (LAMP_Y - camera.eye[1]) / ray[1];
  return {
    x: clamp(camera.eye[0] + ray[0] * reach, LAMP_RANGE.x),
    z: clamp(camera.eye[2] + ray[2] * reach, LAMP_RANGE.z),
  };
}

const TEXTURES = [
  { uniform: "flatPhoto", file: "flat", color: true },
  { uniform: "albedoMap", file: "albedo", color: true },
  { uniform: "surfaceMap", file: "surface", color: false },
  { uniform: "shadowMap", file: "shadows", color: false },
] as const;

async function loadImage(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Could not load ${url}: ${response.status}`);
  return createImageBitmap(await response.blob(), {
    imageOrientation: "flipY",
    colorSpaceConversion: "none",
    premultiplyAlpha: "none",
  });
}

function compile(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("The graphics context was lost");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const [vertex, fragment] = gl.getAttachedShaders(program) ?? [];
    throw new Error(
      `The light shader failed: ${gl.getShaderInfoLog(vertex)} ${gl.getShaderInfoLog(fragment)}`,
    );
  }
  return program;
}

/** Loads a scene and returns a function that draws it under the given light. */
export async function createRenderer(
  canvas: HTMLCanvasElement,
  scene: string,
  signal: AbortSignal,
) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) throw new Error("WebGL 2 is not available");

  const images = await Promise.all(
    TEXTURES.map(({ file }) => loadImage(`/scenes/${scene}/${file}.webp`, signal)),
  );
  // A canvas has one graphics context, so a cancelled load must not touch it.
  signal.throwIfAborted();
  const program = compile(gl);
  gl.useProgram(program);
  const at = (name: string) => gl.getUniformLocation(program, name);

  images.forEach((image, unit) => {
    const { uniform, color } = TEXTURES[unit];
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      color ? gl.SRGB8_ALPHA8 : gl.RGBA8,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      image,
    );
    // Sheets of tiles get no smaller versions, because those would mix neighbouring tiles.
    if (color) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      color ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(at(uniform), unit);
    image.close();
  });

  // One triangle that covers the whole canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  gl.uniform3fv(at("eye"), camera.eye);
  gl.uniform3fv(at("frameCorner"), camera.corner);
  gl.uniform3fv(at("frameRight"), camera.right);
  gl.uniform3fv(at("frameUp"), camera.up);
  const uniforms = {
    crop: at("crop"),
    lamp: at("lamp"),
    lampColor: at("lampColor"),
    fill: at("fill"),
  };

  return {
    draw({ lamp, lampColor, fill }: Lighting, crop = cropFor(canvas.width, canvas.height)) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform4f(uniforms.crop, crop.left, crop.bottom, crop.width, crop.height);
      gl.uniform3f(uniforms.lamp, lamp.x, LAMP_Y, lamp.z);
      gl.uniform3fv(uniforms.lampColor, lampColor);
      gl.uniform3fv(uniforms.fill, fill);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
