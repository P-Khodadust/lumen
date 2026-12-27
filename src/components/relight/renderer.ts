import camera from "./camera.json" with { type: "json" };
import { fragmentShader, vertexShader } from "./shader";

export type Vec3 = [number, number, number];

/** A lamp and where it stands, in meters: left to right, and height above the floor. */
export type Lamp = { x: number; z: number; color: Vec3 };

export type Lighting = {
  /** One or two lamps. */
  lamps: Lamp[];
  /** Even light in the room. */
  fill: Vec3;
  /** The part of the width that shows the surface map instead, from 0 to 1. */
  scan?: [from: number, to: number];
};

/** A part of the canvas in pixels, from the bottom left. */
export type Region = { x: number; y: number; width: number; height: number };

/** How far in front of the set the lamp hangs, and how far it can move. */
const LAMP_Y = -0.5;
const LAMP_RANGE = { x: [-1, 0.8], z: [0.1, 1] } as const;

const PICTURE_ASPECT = 16 / 9;

const clamp = (value: number, [min, max]: readonly [number, number]) =>
  Math.min(Math.max(value, min), max);

/** The studio with the house lights down (dark theme) and up (light theme). */
export const LOOKS: Record<"dark" | "light", { lampColor: Vec3; fill: Vec3 }> = {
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

/** Large screens get fewer pixels than they have, so every graphics chip keeps up. */
const MAX_PIXELS = 2_600_000;

/** Matches the number of pixels to the size on screen. Returns false while the canvas is hidden. */
export function fitCanvas(canvas: HTMLCanvasElement) {
  const { clientWidth, clientHeight } = canvas;
  if (!clientWidth || !clientHeight) return false;
  const most = Math.sqrt(MAX_PIXELS / (clientWidth * clientHeight));
  const density = Math.min(devicePixelRatio, 2, most);
  canvas.width = Math.round(clientWidth * density);
  canvas.height = Math.round(clientHeight * density);
  return true;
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

/** The graphics driver works on this in the background until someone asks for the result. */
function startCompiling(gl: WebGL2RenderingContext) {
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
  return program;
}

function checkCompiled(gl: WebGL2RenderingContext, program: WebGLProgram) {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const [vertex, fragment] = gl.getAttachedShaders(program) ?? [];
    throw new Error(
      `The light shader failed: ${gl.getShaderInfoLog(vertex)} ${gl.getShaderInfoLog(fragment)}`,
    );
  }
}

/** Without a graphics chip the processor would draw every frame and block the page. */
function drawsInSoftware(gl: WebGL2RenderingContext) {
  const names = gl.getExtension("WEBGL_debug_renderer_info");
  const name = String(gl.getParameter(names ? names.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  return /swiftshader|llvmpipe|softpipe|basic render/i.test(name);
}

export type Renderer = Awaited<ReturnType<typeof createRenderer>>;

/** Loads a scene. `draw` shows it under the given light, on all or a part of the canvas. */
export async function createRenderer(
  canvas: HTMLCanvasElement,
  scene: string,
  signal: AbortSignal,
) {
  const gl = canvas.getContext("webgl2", { antialias: false, failIfMajorPerformanceCaveat: true });
  if (!gl || drawsInSoftware(gl)) throw new Error("There is no graphics chip for WebGL 2");

  const program = startCompiling(gl);
  const images = await Promise.all(
    TEXTURES.map(({ file }) => loadImage(`/scenes/${scene}/${file}.webp`, signal)),
  );
  /** Lets the page draw a frame, so clicks and scrolling don't wait for the whole setup. */
  const pause = async () => {
    await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
    // A canvas has one graphics context, so a cancelled load must not touch it.
    signal.throwIfAborted();
  };
  // Asking for the result too early would stop the page until the driver is done.
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  do await pause();
  while (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR));
  checkCompiled(gl, program);
  gl.useProgram(program);
  const at = (name: string) => gl.getUniformLocation(program, name);

  for (const [unit, image] of images.entries()) {
    await pause();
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
  }
  await pause();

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
    lamps: at("lamps"),
    lampColors: at("lampColors"),
    fill: at("fill"),
    scan: at("scan"),
  };

  return {
    clear: () => gl.clear(gl.COLOR_BUFFER_BIT),
    draw(
      { lamps, fill, scan = [0, 0] }: Lighting,
      crop = cropFor(canvas.width, canvas.height),
      region: Region = { x: 0, y: 0, width: canvas.width, height: canvas.height },
    ) {
      gl.viewport(region.x, region.y, region.width, region.height);
      gl.uniform4f(uniforms.crop, crop.left, crop.bottom, crop.width, crop.height);
      const [first, second = { ...first, color: [0, 0, 0] }] = lamps;
      gl.uniform3fv(uniforms.lamps, [first.x, LAMP_Y, first.z, second.x, LAMP_Y, second.z]);
      gl.uniform3fv(uniforms.lampColors, [...first.color, ...second.color]);
      gl.uniform3fv(uniforms.fill, fill);
      gl.uniform2fv(uniforms.scan, scan);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
