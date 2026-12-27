import { useEffect, useMemo } from 'react';
import {
  BoxGeometry, BufferGeometry, CanvasTexture, CylinderGeometry, DoubleSide, ExtrudeGeometry,
  Float32BufferAttribute, LatheGeometry, MeshStandardMaterial, Path, Shape, SphereGeometry, SRGBColorSpace, Vector2,
} from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import { finishedMaterial, type Finish } from './finishes';

export type Position = [number, number, number];
const cube = new BoxGeometry(1, 1, 1);
const sphere = new SphereGeometry(1, 18, 12);
const cylinder = new CylinderGeometry(1, 1, 1, 20);
const materials = new Map<string, MeshStandardMaterial>();
let contactTexture: CanvasTexture | undefined;

export function ContactShade({ p, width, depth, opacity = 0.32 }: {
  p: Position; width: number; depth: number; opacity?: number;
}) {
  if (!contactTexture) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    const shade = ctx.createRadialGradient(32, 32, 9, 32, 32, 31);
    shade.addColorStop(0, '#241811');
    shade.addColorStop(0.56, '#24181198');
    shade.addColorStop(1, '#24181100');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 64, 64);
    contactTexture = new CanvasTexture(canvas);
    contactTexture.colorSpace = SRGBColorSpace;
  }
  return <mesh position={p} rotation-x={-Math.PI / 2} raycast={() => {}}>
    <planeGeometry args={[width, depth]} />
    <meshBasicMaterial map={contactTexture} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
  </mesh>;
}

function material(color: string) {
  let value = materials.get(color);
  if (!value) {
    value = new MeshStandardMaterial({ color, roughness: 0.82 });
    materials.set(color, value);
  }
  return value;
}

export function Block({ p, s, c, yaw = 0, shadow = false, finish, onClick }: {
  p: Position; s: Position; c: string; yaw?: number; shadow?: boolean; finish?: Finish; onClick?: (event: ThreeEvent<MouseEvent>) => void;
}) {
  return <mesh geometry={cube} material={finish ? finishedMaterial(c, finish) : material(c)} position={p} scale={s} rotation-y={yaw}
    castShadow={shadow} receiveShadow onClick={onClick} />;
}

export function Round({ p, s, c, capsule = false, tilt = 0 }: {
  p: Position; s: Position; c: string; capsule?: boolean; tilt?: number;
}) {
  return <mesh geometry={capsule ? cylinder : sphere} material={material(c)} position={p} scale={s} rotation-z={tilt} />;
}

export function Arch({ p, width = 2.65, yaw = 0, depth = 0.52, color = '#b8946c', wall = '#dbbd98' }: {
  p: Position; width?: number; yaw?: number; depth?: number; color?: string; wall?: string;
}) {
  const spring = 2.35;
  const radius = width / 2;
  const height = 4.8;
  const geometry = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(-radius, spring);
    shape.absarc(0, spring, radius, Math.PI, 0, true);
    shape.lineTo(radius, height);
    shape.lineTo(-radius, height);
    shape.closePath();
    return new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 28 });
  }, [radius, depth]);
  const trim = useMemo(() => {
    const shape = new Shape();
    const inner = radius - 0.025;
    shape.moveTo(-radius - 0.14, 0);
    shape.lineTo(-inner, 0);
    shape.lineTo(-inner, spring);
    shape.absarc(0, spring, inner, Math.PI, 0, true);
    shape.lineTo(inner, 0);
    shape.lineTo(radius + 0.14, 0);
    shape.lineTo(radius + 0.14, spring);
    shape.absarc(0, spring, radius + 0.14, 0, Math.PI, false);
    shape.closePath();
    return new ExtrudeGeometry(shape, { depth: depth + 0.13, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.018, bevelSegments: 1, curveSegments: 30 });
  }, [radius, depth]);
  useEffect(() => () => { geometry.dispose(); trim.dispose(); }, [geometry, trim]);
  return <group position={p} rotation-y={yaw}>
    <mesh geometry={geometry} material={finishedMaterial(wall, 'plaster')} position-z={-depth / 2} castShadow receiveShadow />
    <mesh geometry={trim} material={finishedMaterial(color, 'sandstone')} position-z={-depth / 2 - 0.065} castShadow receiveShadow />
  </group>;
}

const jaaliShape = new Shape();
jaaliShape.moveTo(-1.02, -1.51);
jaaliShape.lineTo(1.02, -1.51);
jaaliShape.lineTo(1.02, 1.51);
jaaliShape.lineTo(-1.02, 1.51);
jaaliShape.closePath();
for (let row = 0; row < 7; row++) {
  for (let column = 0; column < 5; column++) {
    const hole = new Path();
    for (let point = 0; point < 8; point++) {
      const angle = point * Math.PI / 4;
      const radius = point % 2 ? 0.106 : 0.175;
      const x = (column - 2) * 0.387 + Math.cos(angle) * radius;
      const y = (row - 3) * 0.386 + Math.sin(angle) * radius;
      if (point === 0) hole.moveTo(x, y);
      else hole.lineTo(x, y);
    }
    hole.closePath();
    jaaliShape.holes.push(hole);
  }
}
const jaaliGeometry = new ExtrudeGeometry(jaaliShape, { depth: 0.09, bevelEnabled: false });
export function Jaali({ p, yaw = 0 }: { p: Position; yaw?: number }) {
  return <group position={p} rotation-y={yaw}>
    <mesh geometry={jaaliGeometry} material={finishedMaterial('#b1845b', 'sandstone')} castShadow receiveShadow />
    {[-1.06, 1.06].map(x => <Block key={x} p={[x, 0, 0]} s={[0.13, 3.18, 0.19]} c="#a77c57" finish="sandstone" shadow />)}
    {[-1.54, 1.54].map(y => <Block key={y} p={[0, y, 0.035]} s={[2.25, 0.13, 0.19]} c="#a77c57" finish="sandstone" shadow />)}
  </group>;
}

export function Plaque({ p, yaw = 0, title, subtitle, width, height, color = '#e7d9bb', ink = '#392f24', onClick }: {
  p: Position; yaw?: number; title: string; subtitle?: string; width: number; height: number; color?: string; ink?: string;
  onClick?: (event: ThreeEvent<MouseEvent>) => void;
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = Math.max(105, Math.round(768 * height / width));
    const ctx = canvas.getContext('2d')!;
    const h = canvas.height;
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 768, h);
    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, 744, h - 24);
    ctx.globalAlpha = 1;
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = Math.min(h * 0.34, 86) + 'px Georgia';
    ctx.fillText(title, 384, h * (subtitle ? 0.42 : 0.54), 691);
    if (subtitle) {
      ctx.font = '500 ' + Math.min(h * 0.15, 30) + 'px system-ui';
      ctx.fillText(subtitle.toUpperCase(), 384, h * 0.72, 660);
    }
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    return result;
  }, [color, ink, title, subtitle, width, height]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <group position={p} rotation-y={yaw} onClick={onClick}>
    <Block p={[0, 0, 0]} s={[width + 0.03, height + 0.03, 0.034]} c="#8f6c46" />
    <mesh position-z={0.019}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  </group>;
}

const planterGeometry = new LatheGeometry([
  [0.00, 0.012], [0.20, 0.012], [0.226, 0.035], [0.252, 0.103], [0.29, 0.24],
  [0.317, 0.395], [0.324, 0.462], [0.342, 0.473], [0.342, 0.507], [0.322, 0.525],
  [0.294, 0.521], [0.286, 0.455],
].map(([x, y]) => new Vector2(x, y)), 36);

export function Planter({ p, size = 1, broad = false }: { p: Position; size?: number; broad?: boolean }) {
  return <group position={p} scale={size}>
    <ContactShade p={[0, 0.013, 0]} width={0.93} depth={0.90} />
    <mesh geometry={planterGeometry} material={finishedMaterial('#a2644b', 'sandstone')} castShadow receiveShadow />
    <Round p={[0, 0.486, 0]} s={[0.293, 0.016, 0.293]} c="#4d3e2f" capsule />
    {Array.from({ length: broad ? 16 : 10 }, (_, i) => {
      const angle = i * 2.399;
      const h = 0.22 + ((i * 37) % 17) / 29;
      const span = 0.13 + h * 0.34;
      const colors = ['#294e38', '#446549', '#567044', '#3c604b'];
      return <group key={i} rotation-y={angle}>
        <Round p={[span * 0.48, 0.54 + h * 0.35, 0]} s={[0.0095, h * 1.12, 0.0095]} c="#465138" capsule tilt={-0.51} />
        <mesh geometry={leafGeometry} material={leafMaterials[i % colors.length]}
          position={[span * 0.56, 0.57 + h * 0.53, 0]} scale={[h * 0.37, h * 0.75, h * 0.37]}
          rotation={[0.18 + (i % 3) * 0.31, i * 0.43, -0.50]} />
      </group>;
    })}
  </group>;
}

const leafGeometry = new BufferGeometry();
const leafVertices: number[] = [];
const leafIndices: number[] = [];
for (let step = 0; step <= 10; step++) {
  const t = step / 10;
  const width = 0.32 * Math.pow(Math.sin(t * Math.PI), 0.82);
  const bend = t * t * 0.35;
  leafVertices.push(-width, t, bend, 0, t, bend + width * 0.55, width, t, bend);
  if (step > 0) {
    const base = (step - 1) * 3;
    leafIndices.push(base, base + 1, base + 3, base + 1, base + 4, base + 3,
      base + 1, base + 2, base + 4, base + 2, base + 5, base + 4);
  }
}
leafGeometry.setAttribute('position', new Float32BufferAttribute(leafVertices, 3));
leafGeometry.setIndex(leafIndices);
leafGeometry.computeVertexNormals();
const leafMaterials = ['#294e38', '#446549', '#567044', '#3c604b'].map(color =>
  new MeshStandardMaterial({ color, side: DoubleSide, roughness: 0.64 }),
);
