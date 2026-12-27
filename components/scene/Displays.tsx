import { useEffect, useMemo, useState } from 'react';
import { CanvasTexture, TextureLoader, SRGBColorSpace, type Texture } from 'three';
import { artwork, owner, projects, journey, skills, type Project } from '../../lib/content';
import { exhibitSpots } from '../../lib/route';
import { Block, ContactShade, Plaque, type Position } from './objects';
import { ExhibitPanel } from './ExhibitPanel';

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

function ImageSurface({ src, width, height, mural = false, faithful = false }: {
  src: string; width: number; height: number; mural?: boolean; faithful?: boolean;
}) {
  const texture = useImageTexture(src);
  return <mesh position-z={mural ? 0.003 : 0.081} receiveShadow={mural}>
    <planeGeometry args={[width, height]} />
    {mural && texture
      ? <meshStandardMaterial map={texture} roughness={0.97} emissiveMap={texture} emissive="#ffffff" emissiveIntensity={0.18} />
      : <meshBasicMaterial key={texture ? 'image' : 'mount'} map={texture} color={texture ? (faithful ? '#ffffff' : '#fff9ef') : '#cab9a0'} toneMapped={false} />}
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
  const paintingSpots: Position[] = [[2.05, 1.96, -8.78], [3.56, 1.96, -8.78], [5.06, 1.96, -8.78]];
  return <>
    <group position={[0.14, 1.98, -8.735]}>
      <ImageSurface src={artwork[3].src} width={2.26} height={2.26} mural />
      <Plaque p={[0.02, -1.38, 0.024]} title={artwork[3].title} width={1.77} height={0.27} color="#d7c6a9" />
    </group>
    <group position={[5.856, 2.03, -6.68]} rotation-y={-Math.PI / 2}>
      <PictureLight y={2.11} width={1.20} />
      <ImageSurface src={artwork[4].src} width={2.26} height={2.26 * artwork[4].height / artwork[4].width} mural />
      <Plaque p={[0, 1.81, 0.022]} title={artwork[4].title} width={2.03} height={0.26} color="#d7c6a9" />
    </group>
    {artwork.slice(0, 3).map((piece, index) => {
      const height = index === 0 ? 1.12 : 1.48;
      const width = height * piece.width / piece.height;
      return <group key={piece.src} position={paintingSpots[index]}>
        <WallWash width={1.45} height={2.66} />
        <PictureLight y={1.07} width={0.80} />
        {index === 2
          ? <ImageSurface src={piece.src} width={width} height={height} faithful />
          : <FramedImage src={piece.src} width={width} height={height} fineArt />}
        <Plaque p={[0, -1.025, 0.031]} title={piece.title} width={1.24} height={0.27} color="#e4d7bd" />
      </group>;
    })}
    <Plaque p={[3.55, 3.78, -8.723]} title="Paintings & murals" subtitle="Swanand Buchake" width={2.37} height={0.41} color="#e0c7a3" />
  </>;
}

const craftColours = ['#29434a', '#4c525e', '#633f35', '#374838'];

function RecordsCabinet({ group, z, onJourney }: { group: typeof journey[number]; z: number; onJourney: () => void }) {
  return <group position={[6.16, 0, z]} rotation-y={Math.PI / 2} onClick={event => {
    if (event.nativeEvent.button !== 0 || event.distance > 6) return;
    event.stopPropagation();
    onJourney();
  }}>
    <Block p={[0, 1.98, -0.015]} s={[2.98, 3.1, 0.11]} c="#b59e80" finish="sandstone" />
    <PictureLight y={3.29} width={1.45} />
    <Plaque p={[0, 2.85, 0.089]} title={group.title} subtitle="Informational exhibit" width={2.46} height={0.42} />
    <ContactShade p={[0, 0.02, 0.49]} width={3.20} depth={1.28} />
    <Block p={[0, 0.46, 0.44]} s={[2.8, 0.91, 0.87]} c="#604435" finish="teak" shadow />
    <Block p={[0, 0.94, 0.44]} s={[2.83, 0.065, 0.92]} c="#ae9160" finish="brass" />
    {group.entries.map((entry, index) => <group key={entry.name} position={[(index % 2 ? 1 : -1) * 0.67, 2.35 - Math.floor(index / 2) * 0.53, 0.09]}>
      <ExhibitPanel title={entry.name} description={entry.date} width={1.23} height={0.45} colour="#41483d" />
    </group>)}
    <mesh position={[0, 1.22, 0.49]}>
      <boxGeometry args={[2.77, 0.52, 0.81]} />
      <meshBasicMaterial color="#bae0d8" transparent opacity={0.12} depthWrite={false} />
    </mesh>
    <Block p={[0, 1.49, 0.905]} s={[2.8, 0.028, 0.026]} c="#a78855" finish="brass" />
    {group.entries.slice(0, 2).map((entry, index) => <group key={entry.name} position={[(index - 0.5) * 1.29, 1.10, 0.55]} rotation-x={-0.58}>
      <Plaque p={[0, 0, 0]} title={entry.name} subtitle={entry.date} width={1.16} height={0.30} />
    </group>)}
  </group>;
}

function CraftInstallations({ onJourney }: { onJourney: () => void }) {
  const education = journey[0].entries[0];
  return <>
    <Plaque p={[10.15, 3.98, 8.949]} yaw={Math.PI} title="Craft Gallery" subtitle="Studies · work · practice" width={2.74} height={0.51} />
    <group position={[13.79, 2.03, -9.11]} rotation-y={-Math.PI / 2} onClick={event => {
      if (event.nativeEvent.button !== 0 || event.distance > 6) return;
      event.stopPropagation();
      onJourney();
    }}>
      <Block p={[0, 0, -0.032]} s={[3.25, 3.42, 0.12]} c="#695543" finish="teak" />
      <Block p={[0, 0.04, 0.033]} s={[3.10, 3.26, 0.056]} c="#5e7065" finish="plaster" />
      <PictureLight y={1.38} width={2.22} />
      <group position={[-0.81, 0.07, 0.081]}><FramedImage src={owner.portrait} width={0.98} height={1.225} fineArt /></group>
      <group position={[0.72, 0.07, 0.097]}><ExhibitPanel title={owner.name} description={owner.introduction}
        detail={education.name + ' · ' + education.detail + ' ' + education.date} width={1.50} height={1.75} /></group>
      <Plaque p={[0, -1.17, 0.085]} title="Biography" width={2.78} height={0.36} />
    </group>
    {craftColours.map((colour, bay) => <group key={colour} position={[13.87, 2.04, -5.38 + bay * 3.55]} rotation-y={-Math.PI / 2}
      onClick={event => {
        if (event.nativeEvent.button !== 0 || event.distance > 6) return;
        event.stopPropagation();
        onJourney();
      }}>
      <Block p={[0, 0.06, 0.005]} s={[3.30, 2.52, 0.12]} c="#7c6249" finish="teak" />
      <Block p={[0, 0.06, 0.075]} s={[3.18, 2.38, 0.04]} c={bay % 2 ? '#ab9072' : '#adb2a1'} finish="plaster" />
      <PictureLight y={1.39} width={2.32} />
      {skills.slice(bay * 2, bay * 2 + 2).map((skill, index) => <group key={skill.title} position={[(index - 0.5) * 1.56, 0.04, 0.104]}>
        <ExhibitPanel {...skill} colour={colour} />
      </group>)}
    </group>)}
    <group position={[6.155, 2.0, -6.88]} rotation-y={Math.PI / 2} onClick={event => {
      if (event.nativeEvent.button !== 0 || event.distance > 7) return;
      event.stopPropagation();
      onJourney();
    }}>
      <Block p={[0, 0.03, 0.03]} s={[5.87, 3.21, 0.13]} c="#546558" finish="plaster" />
      <PictureLight y={1.50} width={3.28} />
      <Plaque p={[0, 1.02, 0.113]} title="Professional timeline" subtitle="Engineering experience & service" width={3.77} height={0.50} />
      <Block p={[0, -0.98, 0.134]} s={[5.12, 0.035, 0.028]} c="#bd9b60" finish="brass" />
      {[journey[1].entries[1], journey[1].entries[2], journey[1].entries[0]].map((entry, index) =>
        <group key={entry.name} position={[(1 - index) * 1.83, -0.063, 0.116]}>
          <ExhibitPanel title={entry.name} description={entry.date} detail={entry.detail} width={1.70} height={1.49} colour="#303c35" />
        </group>)}
    </group>
    <RecordsCabinet group={journey[2]} z={-1.86} onJourney={onJourney} />
    <RecordsCabinet group={journey[3]} z={1.67} onJourney={onJourney} />
  </>;
}

export function Displays({ onProject, onJourney }: { onProject: (project: Project) => void; onJourney: () => void }) {
  return <>
    {projects.map((project, index) => <ColourBay key={project.id} project={project} index={index} onProject={onProject} />)}
    <CourtyardArt />
    <CraftInstallations onJourney={onJourney} />
  </>;
}
