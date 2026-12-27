import { useEffect, useMemo } from 'react';
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { Arch, Block, Jaali, Plaque, Planter, Round } from './objects';

const limestone = '#dfc6a6';
const wall = '#e8d7bb';
const ochre = '#d3a77e';
const teak = '#50342b';
const brass = '#b49762';
const teal = '#546b58';

function Terrazzo() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    let state = 127;
    const random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296);
    ctx.fillStyle = '#c9b197';
    ctx.fillRect(0, 0, 512, 512);
    const chips = ['#eee0cc', '#ad8d77', '#866d5d', '#ddc8b1', '#ba9a83', '#a9a395'];
    for (let i = 0; i < 3500; i++) {
      const x = random() * 512;
      const y = random() * 512;
      const size = 0.45 + random() * random() * 3.9;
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
    <meshStandardMaterial map={texture} roughness={0.75} />
  </mesh>;
}

function Boundary({ z, sign }: { z: number; sign: string }) {
  return <group position-z={z}>
    <Block p={[-4.91, 2.4, 0]} s={[2.18, 4.8, 0.3]} c={limestone} shadow />
    <Block p={[2.415, 2.4, 0]} s={[7.17, 4.8, 0.3]} c={limestone} shadow />
    <Arch p={[-2.5, 0, 0]} width={2.66} wall={limestone} />
    <Plaque p={[2.67, 3.66, 0.17]} title={sign} width={2.05} height={0.38} color="#c6a776" />
  </group>;
}

function BeamLight({ x, z, height = 4.15 }: { x: number; z: number; height?: number }) {
  return <group position={[x, height, z]}>
    <Block p={[0, 0.07, 0]} s={[3.7, 0.075, 0.22]} c={teak} />
    <mesh rotation-x={Math.PI / 2}>
      <planeGeometry args={[3.55, 0.12]} />
      <meshBasicMaterial color="#fff0c3" />
    </mesh>
  </group>;
}

function Bench({ x, z, yaw = 0 }: { x: number; z: number; yaw?: number }) {
  return <group position={[x, 0, z]} rotation-y={yaw}>
    <Block p={[0, 0.47, 0]} s={[1.9, 0.15, 0.51]} c={teak} shadow />
    {[-0.69, 0.69].map(x => <Block key={x} p={[x, 0.21, 0]} s={[0.16, 0.42, 0.38]} c={brass} />)}
  </group>;
}

export function Building() {
  return <>
    <Terrazzo />
    <Block p={[-6.13, 2.4, -6.5]} s={[0.26, 4.8, 31]} c={wall} shadow />
    <Block p={[4, 2.4, -22.13]} s={[20.3, 4.8, 0.26]} c={wall} shadow />
    <Block p={[4, 2.4, 9.13]} s={[20.3, 4.8, 0.26]} c={wall} shadow />
    <Block p={[14.13, 2.4, -6.5]} s={[0.26, 4.8, 31]} c={wall} shadow />
    <Block p={[6, 2.4, -18.36]} s={[0.24, 4.8, 7.28]} c={wall} shadow />
    <Block p={[6, 2.4, -3.38]} s={[0.24, 4.8, 16.78]} c={wall} shadow />
    <Block p={[6, 2.4, 8.43]} s={[0.24, 4.8, 1.14]} c={wall} shadow />
    <Arch p={[6, 0, -13.15]} width={3.12} yaw={Math.PI / 2} wall={wall} />
    <Arch p={[6, 0, 6.4]} width={2.92} yaw={Math.PI / 2} wall={wall} />
    <Boundary z={0} sign="The Courtyard" />
    <Boundary z={-9} sign="Main Exhibition" />
    <Block p={[0, 4.78, 4.54]} s={[12.1, 0.35, 9.1]} c="#d6b48d" />
    <Block p={[0, 4.8, -15.55]} s={[12, 0.28, 13.1]} c="#e1c5a3" />
    <Block p={[10, 4.8, -6.5]} s={[8, 0.28, 31]} c="#e1c5a3" />
    <Block p={[-4.87, 4.72, -4.5]} s={[2.23, 0.23, 9]} c="#c8996f" />
    <Block p={[4.95, 4.72, -4.5]} s={[2.1, 0.23, 9]} c="#c8996f" />
    {[-3.8, 4].map(x => [-1.3, -7.7].map(z =>
      <group key={x + ':' + z}>
        <Block p={[x, 2.37, z]} s={[0.27, 4.73, 0.27]} c={ochre} shadow />
        <Block p={[x, 0.19, z]} s={[0.45, 0.38, 0.45]} c="#af7c59" />
        <Block p={[x, 4.48, z]} s={[0.47, 0.28, 0.47]} c="#b78660" />
      </group>,
    ))}
    {[1.8, 3.96].map(z => <group key={z}>
      <Jaali p={[5.78, 2.13, z]} yaw={-Math.PI / 2} />
      <Block p={[5.96, 2.16, z]} s={[0.065, 3.05, 2.19]} c="#6a634b" />
    </group>)}
    <Jaali p={[3.95, 1.84, 0.25]} />
    <Block p={[3.95, 1.84, 0.20]} s={[2.18, 3.05, 0.035]} c="#71543d" />
    {[-2.6, -5, -7.35].map(z => <Jaali key={z} p={[-5.76, 2.1, z]} yaw={Math.PI / 2} />)}
    <Block p={[1.27, 0.23, -4.68]} s={[3.01, 0.46, 3.28]} c="#bc906a" shadow />
    <Block p={[1.27, 0.47, -4.68]} s={[2.72, 0.09, 3]} c="#684e3a" />
    <Planter p={[1.3, 0.52, -4.7]} size={1.65} broad />
    <Planter p={[0.3, 0.52, -5.65]} size={0.59} />
    <Planter p={[2.2, 0.52, -3.91]} size={0.62} />
    <Bench x={4.03} z={-4.68} yaw={Math.PI / 2} />
    <Bench x={-4.88} z={-4.68} yaw={Math.PI / 2} />
    <Bench x={2.63} z={-16.3} />
    <Bench x={12.0} z={-6.9} yaw={Math.PI / 2} />
    <Planter p={[-5.05, 0, 0.86]} size={1.3} />
    <Planter p={[4.6, 0, 1.07]} size={1.3} broad />
    <Planter p={[12.64, 0, 5.1]} size={1.5} />
    <Planter p={[4.93, 0, -20.84]} size={1.18} />
    <Block p={[0, 0.10, 8.88]} s={[11.95, 0.19, 0.045]} c={teak} />
    <Block p={[-5.92, 0.1, -6.5]} s={[0.07, 0.19, 30.95]} c={teak} />
    <Block p={[0, 0.1, -21.91]} s={[11.95, 0.19, 0.05]} c={teak} />
    <Block p={[13.92, 0.1, -6.5]} s={[0.06, 0.19, 30.95]} c={teak} />
    <Block p={[0, 2.16, 0.172]} s={[0.88, 3.3, 0.075]} c={teal} />
    <Block p={[0, 2.16, 0.22]} s={[0.66, 2.91, 0.025]} c="#375245" />
    <Round p={[0, 2.52, 0.27]} s={[0.23, 0.23, 0.04]} c="#c9a86d" />
    <BeamLight x={0.58} z={3.04} />
    {[-11, -15.75, -20.5].map(z => <BeamLight key={z} x={-0.25} z={z} />)}
    {[-11, -6, -1, 4].map(z => <BeamLight key={z} x={9.7} z={z} />)}
  </>;
}
