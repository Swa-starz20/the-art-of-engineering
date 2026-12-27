import { useEffect, useMemo, useState } from 'react';
import { CanvasTexture, TextureLoader, SRGBColorSpace, type Texture } from 'three';
import { artwork, owner, projects, journey, skills, type Project } from '../../lib/content';
import { exhibitSpots } from '../../lib/route';
import { Block, Plaque, type Position } from './objects';

export function useImageTexture(src: string) {
  const [texture, setTexture] = useState<Texture>();
  useEffect(() => {
    let active = true;
    const asset = new TextureLoader().load(src, result => {
      if (!active) return;
      result.colorSpace = SRGBColorSpace;
      result.anisotropy = 4;
      setTexture(result);
    }, undefined, () => {});
    return () => { active = false; asset.dispose(); };
  }, [src]);
  return texture;
}

function ImageSurface({ src, width, height, mural = false }: { src: string; width: number; height: number; mural?: boolean }) {
  const texture = useImageTexture(src);
  return <mesh position-z={mural ? 0.003 : 0.081} receiveShadow={mural}>
    <planeGeometry args={[width, height]} />
    {mural && texture
      ? <meshStandardMaterial map={texture} roughness={0.97} emissiveMap={texture} emissive="#ffffff" emissiveIntensity={0.18} />
      : <meshBasicMaterial key={texture ? 'image' : 'mount'} map={texture} color={texture ? '#fff9ef' : '#cab9a0'} toneMapped={false} />}
  </mesh>;
}

function FramedImage({ src, width, height, fineArt = false }: { src: string; width: number; height: number; fineArt?: boolean }) {
  const outer = fineArt ? 0.22 : 0.17;
  return <>
    <Block p={[0, 0, -0.018]} s={[width + outer, height + outer, 0.115]} c="#51392c" finish="teak" shadow />
    <Block p={[0, 0, 0.046]} s={[width + outer - 0.061, height + outer - 0.061, 0.032]} c="#c2a572" finish="brass" />
    <Block p={[0, 0, 0.066]} s={[width + 0.034, height + 0.034, 0.023]} c="#d9ccb6" />
    <ImageSurface src={src} width={width} height={height} />
  </>;
}

let washTexture: CanvasTexture | undefined;
function poolOfLight() {
  if (washTexture) return washTexture;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext('2d')!;
  context.scale(1, 1.4);
  const halo = context.createRadialGradient(64, 32, 1, 64, 32, 57);
  halo.addColorStop(0, '#ffecd4cc');
  halo.addColorStop(0.38, '#ffecd46b');
  halo.addColorStop(1, '#ffecd400');
  context.fillStyle = halo;
  context.fillRect(0, 0, 128, 128);
  washTexture = new CanvasTexture(canvas);
  washTexture.colorSpace = SRGBColorSpace;
  return washTexture;
}

function WallWash({ width, height, opacity = 0.3 }: { width: number; height: number; opacity?: number }) {
  const map = useMemo(poolOfLight, []);
  return <mesh position={[0, 0.46, 0.035]} raycast={() => {}}>
    <planeGeometry args={[width, height]} />
    <meshBasicMaterial map={map} transparent opacity={opacity} depthWrite={false} toneMapped={false} />
  </mesh>;
}

function PictureLight({ y, width }: { y: number; width: number }) {
  return <group position-y={y}>
    <Block p={[0, 0, 0.06]} s={[0.13, 0.11, 0.18]} c="#756143" finish="brass" />
    <Block p={[0, -0.038, 0.19]} s={[width, 0.06, 0.13]} c="#836c49" finish="brass" />
    <mesh position={[0, -0.071, 0.19]} rotation-x={Math.PI / 2}>
      <planeGeometry args={[width * 0.88, 0.062]} />
      <meshBasicMaterial color="#ffdc9f" toneMapped={false} />
    </mesh>
  </group>;
}

function ColourBay({ project, index, onProject }: { project: Project; index: number; onProject: (project: Project) => void }) {
  const { x, z, yaw } = exhibitSpots[index];
  return <group position={[x, 1.95, z]} rotation-y={yaw} onClick={event => {
    if (event.nativeEvent.button !== 0 || event.distance > 8) return;
    event.stopPropagation();
    onProject(project);
  }}>
    <Block p={[0, 0.13, -0.046]} s={[2.26, 3.04, 0.095]} c="#86765f" finish="sandstone" />
    <Block p={[0, 0.13, 0.006]} s={[2.18, 2.96, 0.04]} c={project.color} finish="plaster" />
    <WallWash width={2.12} height={2.75} opacity={0.22} />
    <PictureLight y={0.99} width={1.28} />
    <group position-z={0.063}><FramedImage src={project.image || '/exhibits/' + project.id + '.webp'} width={1.75} height={1.094} /></group>
    <Plaque p={[0, -0.87, 0.045]} width={1.67} height={0.41} title={project.name}
      subtitle={String(index + 1).padStart(2, '0') + '  /  ' + (project.image ? project.category : 'Concept diagram')}
      color="#e3d5bb" />
  </group>;
}

function CourtyardArt() {
  const paintingSpots: Position[] = [[2.58, 2.10, -8.78], [4.40, 2.10, -8.78]];
  return <>
    <group position={[0.21, 1.98, -8.735]}>
      <ImageSurface src={artwork[2].src} width={2.40} height={2.40} mural />
      <Plaque p={[0.02, -1.44, 0.024]} title={artwork[2].title} width={1.42} height={0.22} color="#d7c6a9" />
    </group>
    <group position={[5.856, 2.03, -6.68]} rotation-y={-Math.PI / 2}>
      <ImageSurface src={artwork[3].src} width={2.26} height={2.26 * 1350 / 1013} mural />
      <Plaque p={[0, -1.68, 0.022]} title={artwork[3].title} width={1.57} height={0.23} color="#d7c6a9" />
    </group>
    {artwork.slice(0, 2).map((piece, index) => {
      const height = index ? 1.66 : 1.36;
      return <group key={piece.src} position={paintingSpots[index]}>
        <WallWash width={1.65} height={2.95} />
        <PictureLight y={1.29} width={0.87} />
        <FramedImage src={piece.src} width={height * piece.width / piece.height} height={height} fineArt />
        <Plaque p={[0, -1.10, 0.031]} title={piece.title} width={1.34} height={0.24} color="#e4d7bd" />
      </group>;
    })}
    <Plaque p={[2.70, 3.98, -8.723]} title="Paintings & murals" subtitle="Swanand Buchake" width={2.37} height={0.41} color="#e0c7a3" />
  </>;
}

function CraftInstallations() {
  return <>
    <Plaque p={[10.69, 3.10, 8.949]} yaw={Math.PI} title="Craft Gallery" subtitle="Studies · work · practice" width={2.74} height={0.51} />
    <group position={[13.79, 2.03, -6.15]} rotation-y={-Math.PI / 2}>
      <Block p={[0, 0, -0.032]} s={[2.72, 3.42, 0.12]} c="#695543" finish="teak" />
      <Block p={[0, 0.04, 0.033]} s={[2.58, 3.26, 0.056]} c="#768173" finish="plaster" />
      <PictureLight y={1.36} width={1.14} />
      <group position-z={0.081}><FramedImage src={owner.portrait} width={1.01} height={1.26} fineArt /></group>
      <Plaque p={[0, -1.02, 0.085]} title={owner.name} subtitle="Software engineer · artist" width={1.91} height={0.39} />
    </group>
    {skills.map((skill, index) => <group key={skill.title} position={[13.87, 2.15, -2.65 + index * 2.55]} rotation-y={-Math.PI / 2}>
      <Block p={[0, 0.18, -0.016]} s={[2.43, 2.38, 0.13]} c="#7c6249" finish="teak" />
      <Block p={[0, 0.18, 0.057]} s={[2.30, 2.25, 0.038]} c={index % 2 ? '#b7a185' : '#b9b8a7'} finish="plaster" />
      <PictureLight y={1.22} width={1.18} />
      <Plaque p={[0, 0.28, 0.093]} title={skill.title} subtitle={skill.detail} width={1.96} height={0.87} />
      <Block p={[0, -0.66, 0.11]} s={[1.98, 0.027, 0.13]} c="#b89b68" finish="brass" />
    </group>)}
    {journey.map((item, index) => <group key={item.title} position={[6.17, 2.03, -8.47 + index * 3.66]} rotation-y={Math.PI / 2}>
      <Block p={[0, 0.06, 0]} s={[2.86, 2.95, 0.08]} c="#a18568" finish="sandstone" />
      <Block p={[0, 0.06, 0.051]} s={[2.72, 2.80, 0.035]} c="#ece1ce" finish="plaster" />
      <PictureLight y={1.23} width={1.32} />
      <Plaque p={[0, 0.80, 0.081]} title={item.title} subtitle={item.entries[0]?.date} width={2.18} height={0.46} color="#e4d0ab" />
      {item.entries.slice(0, 3).map((entry, i) => <Plaque key={entry.name} p={[0, 0.24 - i * 0.48, 0.081]}
        title={entry.name} subtitle={entry.date} width={2.18} height={0.325} color="#eadfc8" />)}
    </group>)}
  </>;
}

export function Displays({ onProject }: { onProject: (project: Project) => void }) {
  return <>
    {projects.map((project, index) => <ColourBay key={project.id} project={project} index={index} onProject={onProject} />)}
    <CourtyardArt />
    <CraftInstallations />
  </>;
}
