import { CanvasTexture, MeshStandardMaterial, RepeatWrapping } from 'three';

export type Finish = 'plaster' | 'sandstone' | 'teak' | 'brass';
const textureCache = new Map<Finish, CanvasTexture>();

function grain(kind: Finish) {
  const cached = textureCache.get(kind);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  const size = 256;
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d')!;
  const pixels = context.createImageData(size, size);
  let seed = 459001;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const octaves = [[3, 13], [8, 8], [19, 5]].map(([cells, amplitude]) => ({
    cells, amplitude, values: Array.from({ length: cells * cells }, () => random() - 0.5),
  }));
  function mottling(x: number, y: number) {
    let shade = 0;
    for (const { cells, amplitude, values } of octaves) {
      const u = x * cells / size;
      const v = y * cells / size;
      const i = Math.floor(u);
      const j = Math.floor(v);
      const at = (column: number, row: number) => values[(row % cells) * cells + (column % cells)];
      const fu = u - i;
      const fv = v - j;
      const a = fu * fu * (3 - 2 * fu);
      const b = fv * fv * (3 - 2 * fv);
      const upper = at(i, j) * (1 - a) + at(i + 1, j) * a;
      const lower = at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a;
      shade += (upper * (1 - b) + lower * b) * amplitude;
    }
    return shade;
  }
  const tau = Math.PI * 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size * tau;
      const v = y / size * tau;
      const noise = random() - 0.5;
      const plaster = mottling(x, y);
      const wood = Math.sin(u * 28 + Math.cos(v * 2) * 2.9 + Math.sin(u * 8)) * 13
        + Math.cos(u * 12 + Math.sin(v * 2) * 0.9) * 11;
      const stone = Math.sin(v * 17 + Math.cos(u * 2) * 1.9) * 5;
      const base = kind === 'teak' ? wood + noise * 14
        : kind === 'sandstone' ? plaster + stone + noise * 19
        : kind === 'brass' ? Math.sin(u * 63) * 3 + noise * 8
        : plaster + noise * 14;
      const offset = (y * size + x) * 4;
      pixels.data.set([230 + base, 230 + base, 230 + base, 255], offset);
    }
  }
  context.putImageData(pixels, 0, 0);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.anisotropy = 4;
  textureCache.set(kind, texture);
  return texture;
}

const finishMaterials = new Map<string, MeshStandardMaterial>();

export function finishedMaterial(color: string, finish: Finish) {
  const key = finish + color;
  const cached = finishMaterials.get(key);
  if (cached) return cached;
  const bronze = finish === 'brass';
  const material = new MeshStandardMaterial({
    color,
    roughness: bronze ? 0.43 : finish === 'teak' ? 0.6 : finish === 'sandstone' ? 0.79 : 0.9,
    metalness: bronze ? 0.42 : 0,
  });
  const texture = grain(finish);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.finishMap = { value: texture };
    shader.uniforms.finishScale = { value: finish === 'teak' ? 1.40 : finish === 'brass' ? 2.3 : 0.92 };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 finishPoint; varying vec3 finishNormal;')
      .replace('#include <project_vertex>', `
        #include <project_vertex>
        finishPoint = (modelMatrix * vec4(transformed, 1.0)).xyz;
        finishNormal = normalize(mat3(modelMatrix) * objectNormal);
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D finishMap; uniform float finishScale; varying vec3 finishPoint; varying vec3 finishNormal;')
      .replace('#include <color_fragment>', `
        #include <color_fragment>
        vec3 facing = abs(finishNormal);
        vec2 grainUV = facing.y > max(facing.x, facing.z) ? finishPoint.xz
          : (facing.x > facing.z ? finishPoint.zy : finishPoint.xy);
        diffuseColor.rgb *= texture2D(finishMap, grainUV * finishScale).rgb;
      `);
  };
  finishMaterials.set(key, material);
  return material;
}
