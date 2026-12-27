import { useEffect, useMemo, useRef } from 'react';
import { CanvasTexture, Object3D, RepeatWrapping, SRGBColorSpace, type InstancedMesh } from 'three';
import { Arch, Block, ContactShade, Jaali, Plaque, Planter, Round } from './objects';

const limestone = '#d3b991';
const wall = '#dfccb1';
const ochre = '#c1a077';
const teak = '#674936';
const brass = '#b29765';
const teal = '#546b58';

function Terrazzo() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    let state = 127;
    const random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
    ctx.fillStyle = '#b9ab95';
    ctx.fillRect(0, 0, 512, 512);
    const chips = ['#e2d6bd', '#9b8069', '#867769', '#d2c2a8', '#ae947a', '#a4a391'];
    for (let i = 0; i < 4800; i++) {
      const x = random() * 512;
      const y = random() * 512;
      const size = 0.40 + random() * random() * 4.2;
      ctx.fillStyle = chips[i % chips.length];
      ctx.beginPath();
      ctx.moveTo(x - size, y);
      ctx.lineTo(x - size * 0.38, y + size);
      ctx.lineTo(x + size, y + size * 0.31);
      ctx.lineTo(x + size * 0.25, y - size);
      ctx.fill();
    }
    const result = new CanvasTexture(canvas);
    result.colorSpace = SRGBColorSpace;
    result.wrapS = result.wrapT = RepeatWrapping;
    result.repeat.set(15, 23);
    result.anisotropy = 4;
    return result;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return <mesh rotation-x={-Math.PI / 2} position={[4, 0, -6.5]} receiveShadow>
    <planeGeometry args={[20.5, 31.3]} />
    <meshStandardMaterial map={texture} roughness={0.64} />
  </mesh>;
}

function Boundary({ z, sign }: { z: number; sign: string }) {
  return <group position-z={z}>
    <Block p={[-4.91, 2.4, 0]} s={[2.18, 4.8, 0.42]} c={limestone} finish="plaster" shadow />
    <Block p={[2.415, 2.4, 0]} s={[7.17, 4.8, 0.42]} c={limestone} finish="plaster" shadow />
    <Arch p={[-2.5, 0, 0]} width={2.66} wall={limestone} />
    <Plaque p={z < 0 ? [-2.5, 4.16, 0.342] : [2.67, 3.76, 0.235]} title={sign} width={2.05} height={0.38} color="#d1b78b" />
    {[-0.247, 0.247].map(side => <Block key={side} p={[2.415, 0.143, side]} s={[7.09, 0.286, 0.06]} c="#a78360" finish="sandstone" />)}
  </group>;
}

function BeamLight({ x, z, height = 4.15 }: { x: number; z: number; height?: number }) {
  return <group position={[x, height, z]}>
    <Block p={[0, 0.07, 0]} s={[3.7, 0.075, 0.22]} c={teak} finish="teak" />
    {[-1.52, 1.52].map(at => <Block key={at} p={[at, 0.22, 0]} s={[0.035, 0.32, 0.035]} c="#836746" finish="brass" />)}
    <mesh rotation-x={Math.PI / 2}>
      <planeGeometry args={[3.55, 0.12]} />
      <meshBasicMaterial color="#fff0c3" />
    </mesh>
  </group>;
}

function Bench({ x, z, yaw = 0 }: { x: number; z: number; yaw?: number }) {
  return <group position={[x, 0, z]} rotation-y={yaw}>
    <ContactShade p={[0, 0.016, 0]} width={2.38} depth={0.88} />
    <Block p={[0, 0.31, 0]} s={[1.70, 0.51, 0.48]} c="#a68e70" finish="sandstone" shadow />
    <Block p={[0, 0.57, 0]} s={[1.94, 0.084, 0.58]} c={teak} finish="teak" shadow />
    <Block p={[0, 0.54, 0]} s={[1.85, 0.018, 0.53]} c={brass} finish="brass" />
  </group>;
}

function CeilingSlats({ x, z, span, count }: { x: number; z: number; span: number; count: number }) {
  const ref = useRef<InstancedMesh>(null);
  useEffect(() => {
    if (!ref.current) return;
    const pivot = new Object3D();
    for (let i = 0; i < count; i++) {
      pivot.position.set(x + (i - (count - 1) / 2) * 0.23, 4.57, z);
      pivot.updateMatrix();
      ref.current.setMatrixAt(i, pivot.matrix);
    }
    ref.current.computeBoundingSphere();
    ref.current.instanceMatrix.needsUpdate = true;
  }, [x, z, count]);
  return <instancedMesh ref={ref} args={[undefined, undefined, count]} receiveShadow>
    <boxGeometry args={[0.09, 0.16, span]} />
    <meshStandardMaterial color="#70573e" roughness={0.73} />
  </instancedMesh>;
}

export function Building() {
  return <>
    <Terrazzo />
    <Block p={[-6.13, 2.4, -6.5]} s={[0.26, 4.8, 31]} c={wall} finish="plaster" shadow />
    <Block p={[4, 2.4, -22.13]} s={[20.3, 4.8, 0.26]} c={wall} finish="plaster" shadow />
    <Block p={[4, 2.4, 9.13]} s={[20.3, 4.8, 0.26]} c={wall} finish="plaster" shadow />
    <Block p={[14.13, 2.4, -6.5]} s={[0.26, 4.8, 31]} c={wall} finish="plaster" shadow />
    <Block p={[6, 2.4, -18.36]} s={[0.24, 4.8, 7.28]} c={wall} finish="plaster" shadow />
    <Block p={[6, 2.4, -3.38]} s={[0.24, 4.8, 16.78]} c={wall} finish="plaster" shadow />
    <Block p={[6, 2.4, 8.43]} s={[0.24, 4.8, 1.14]} c={wall} finish="plaster" shadow />
    <Arch p={[6, 0, -13.15]} width={3.12} yaw={Math.PI / 2} wall={wall} />
    <Arch p={[6, 0, 6.4]} width={2.92} yaw={Math.PI / 2} wall={wall} />
    <Boundary z={0} sign="The Courtyard" />
    <Boundary z={-9} sign="Main Exhibition" />
    <Block p={[0, 4.78, 4.54]} s={[12.1, 0.35, 9.1]} c="#c8b293" finish="plaster" />
    <Block p={[0, 4.8, -15.55]} s={[12, 0.28, 13.1]} c="#cab596" finish="plaster" />
    <Block p={[10, 4.8, -6.5]} s={[8, 0.28, 31]} c="#c3ad90" finish="plaster" />
    <CeilingSlats x={1.3} z={4.28} span={8.4} count={31} />
    <CeilingSlats x={0.03} z={-15.48} span={12.8} count={18} />
    <CeilingSlats x={10.2} z={-5.4} span={27.4} count={13} />
    <Block p={[-4.87, 4.72, -4.5]} s={[2.23, 0.23, 9]} c="#c8996f" />
    <Block p={[4.95, 4.72, -4.5]} s={[2.1, 0.23, 9]} c="#c8996f" />
    {[-3.8, 5.67].map(x => [-1.3, -7.7].map(z =>
      <group key={x + ':' + z}>
        <Block p={[x, 2.37, z]} s={[0.34, 4.73, 0.34]} c={ochre} finish="sandstone" shadow />
        <Block p={[x, 0.18, z]} s={[0.58, 0.36, 0.58]} c="#a7805d" finish="sandstone" />
        <Block p={[x, 0.39, z]} s={[0.44, 0.07, 0.44]} c="#b8966a" finish="sandstone" />
        <Block p={[x, 4.46, z]} s={[0.55, 0.24, 0.55]} c="#ab865f" finish="sandstone" />
      </group>,
    ))}
    {[1.8, 3.96].map(z => <group key={z}>
      <Jaali p={[5.78, 2.13, z]} yaw={-Math.PI / 2} />
      <Block p={[5.96, 2.16, z]} s={[0.065, 3.05, 2.19]} c="#6a634b" />
    </group>)}
    <Jaali p={[3.95, 1.84, 0.25]} />
    <Block p={[3.95, 1.84, 0.20]} s={[2.18, 3.05, 0.035]} c="#71543d" />
    {[-2.6, -5, -7.35].map(z => <Jaali key={z} p={[-5.76, 2.1, z]} yaw={Math.PI / 2} />)}
    <Block p={[1.55, 0.13, -4.50]} s={[3.02, 0.27, 2.50]} c="#ad8e69" finish="sandstone" shadow />
    <Block p={[1.55, 0.27, -4.50]} s={[3.12, 0.09, 2.62]} c="#c1a681" finish="sandstone" />
    <Block p={[1.55, 0.32, -4.50]} s={[2.88, 0.02, 2.36]} c="#67533e" />
    <Planter p={[2.38, 0.33, -3.64]} size={1.04} broad />
    <Planter p={[0.54, 0.33, -5.31]} size={0.62} />
    <Planter p={[1.11, 0.33, -3.74]} size={0.53} />
    <Planter p={[2.55, 0.33, -5.29]} size={0.56} />
    <Bench x={4.03} z={-4.68} yaw={Math.PI / 2} />
    <Bench x={-4.88} z={-4.68} yaw={Math.PI / 2} />
    <Bench x={-0.20} z={-15.77} />
    <Bench x={12.0} z={-6.9} yaw={Math.PI / 2} />
    <Bench x={11.70} z={3.23} yaw={Math.PI / 2} />
    <Planter p={[-5.05, 0, 0.86]} size={1.3} />
    <Planter p={[4.6, 0, 1.07]} size={1.3} broad />
    <Planter p={[12.64, 0, 5.1]} size={1.5} />
    <Planter p={[12.60, 0, -13.79]} size={1.27} broad />
    <Planter p={[4.93, 0, -20.84]} size={1.18} />
    <Block p={[0, 0.12, 8.93]} s={[11.95, 0.24, 0.10]} c="#997a58" finish="sandstone" />
    <Block p={[-5.92, 0.12, -6.5]} s={[0.1, 0.24, 30.95]} c="#997a58" finish="sandstone" />
    <Block p={[0, 0.12, -21.91]} s={[11.95, 0.24, 0.1]} c="#997a58" finish="sandstone" />
    <Block p={[13.92, 0.12, -6.5]} s={[0.1, 0.24, 30.95]} c="#997a58" finish="sandstone" />
    <Block p={[10.02, 0.12, 8.94]} s={[7.95, 0.24, 0.10]} c="#997a58" finish="sandstone" />
    <Block p={[10.01, 0.12, -21.94]} s={[7.95, 0.24, 0.10]} c="#997a58" finish="sandstone" />
    <Block p={[6.15, 0.12, -3.38]} s={[0.105, 0.24, 16.69]} c="#997a58" finish="sandstone" />
    <Block p={[5.85, 0.12, -18.36]} s={[0.10, 0.24, 7.23]} c="#997a58" finish="sandstone" />
    <Block p={[0.18, 4.42, 8.91]} s={[11.65, 0.18, 0.18]} c="#b39877" finish="sandstone" />
    <Block p={[10.02, 4.42, 8.91]} s={[7.88, 0.18, 0.18]} c="#b39877" finish="sandstone" />
    <Block p={[13.91, 4.45, -6.48]} s={[0.20, 0.18, 30.77]} c="#b39877" finish="sandstone" />
    <Block p={[-5.91, 4.45, -6.48]} s={[0.20, 0.18, 30.77]} c="#b39877" finish="sandstone" />
    <group position={[0.67, 2.09, 8.88]} rotation-y={Math.PI}>
      <Block p={[0, 0.23, 0]} s={[3.47, 2.40, 0.12]} c="#526156" finish="plaster" />
      <Plaque p={[0, 0.32, 0.083]} title="The Art of Engineering" subtitle="Swanand Buchake" width={3.02} height={0.76} color="#dac59e" />
    </group>
    <group position={[-2.47, 0, 8.91]} rotation-y={Math.PI}>
      <Block p={[0, 1.49, 0]} s={[2.47, 2.98, 0.17]} c="#9e7e58" finish="sandstone" />
      {[-1, 1].map(side => <group key={side}>
        <Block p={[side * 0.548, 1.40, 0.089]} s={[1.07, 2.79, 0.092]} c="#594437" finish="teak" />
        <Block p={[side * 0.548, 1.57, 0.141]} s={[0.83, 1.93, 0.023]} c="#6f5137" finish="teak" />
        <Block p={[side * 0.107, 1.22, 0.196]} s={[0.045, 0.34, 0.069]} c="#c19f64" finish="brass" />
      </group>)}
      <Plaque p={[0, 3.37, 0.02]} title="Entrance" width={1.58} height={0.38} color="#dac59e" />
    </group>
    <Jaali p={[3.77, 2.06, 8.82]} yaw={Math.PI} />
    <Jaali p={[8.16, 2.06, 8.82]} yaw={Math.PI} />
    <Jaali p={[12.15, 2.06, 8.82]} yaw={Math.PI} />
    <Plaque p={[-2.5, 4.13, -9.34]} yaw={Math.PI} title="The Courtyard" width={1.95} height={0.38} color="#dac59e" />
    {[-4.73, 4.77].map(x => <Block key={x} p={[x, 0.006, -15.53]} s={[0.027, 0.012, 12.52]} c="#b09665" finish="brass" />)}
    <Block p={[0.02, 0.006, -20.65]} s={[9.5, 0.012, 0.027]} c="#b09665" finish="brass" />
    {[-3.93, 3.89].map(x => <Block key={x} p={[x, 0.006, 4.5]} s={[0.026, 0.012, 8.2]} c="#b09665" finish="brass" />)}
    <Block p={[0, 2.16, 0.172]} s={[0.88, 3.3, 0.075]} c={teal} />
    <Block p={[0, 2.16, 0.22]} s={[0.66, 2.91, 0.025]} c="#375245" />
    <Round p={[0, 2.52, 0.27]} s={[0.23, 0.23, 0.04]} c="#c9a86d" />
    <BeamLight x={0.58} z={3.04} />
    {[-11, -15.75, -20.5].map(z => <BeamLight key={z} x={-0.25} z={z} />)}
    {[-11, -6, -1, 4].map(z => <BeamLight key={z} x={9.7} z={z} />)}
  </>;
}
