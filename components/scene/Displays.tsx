import { useEffect, useState } from 'react';
import { TextureLoader, SRGBColorSpace, type Texture } from 'three';
import { owner, projects, journey, skills, type Project } from '../../lib/content';
import { Block, Plaque, type Position } from './objects';

function FramedImage({ src, width, height }: { src?: string; width: number; height: number }) {
  const [texture, setTexture] = useState<Texture>();
  useEffect(() => {
    if (!src) return;
    let active = true;
    const asset = new TextureLoader().load(src, result => {
      if (!active) return;
      result.colorSpace = SRGBColorSpace;
      setTexture(result);
    }, undefined, () => {});
    return () => { active = false; asset.dispose(); };
  }, [src]);
  return <>
    <Block p={[0, 0, 0]} s={[width + 0.18, height + 0.18, 0.085]} c="#4c352a" shadow />
    <Block p={[0, 0, 0.052]} s={[width + 0.108, height + 0.108, 0.036]} c="#c0a474" />
    <Block p={[0, 0, 0.077]} s={[width + 0.06, height + 0.06, 0.025]} c="#e9dac1" />
    <mesh position-z={0.093}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial key={texture ? 'image' : 'mount'} map={texture} color={texture ? '#ffffff' : '#c5b59e'} />
    </mesh>
  </>;
}

const exhibitSpots: { p: Position; yaw: number }[] = [
  ...[-4.4, -1.47, 1.47, 4.4].map(x => ({ p: [x, 2.22, -21.86] as Position, yaw: 0 })),
  ...[-11.3, -14.7, -18.18].map(z => ({ p: [-5.86, 2.19, z] as Position, yaw: Math.PI / 2 })),
  ...[-15.68, -18.14, -20.56].map(z => ({ p: [5.82, 2.19, z] as Position, yaw: -Math.PI / 2 })),
];

export function Displays({ onProject }: { onProject: (project: Project) => void }) {
  return <>
    {projects.map((project, index) => {
      const { p, yaw } = exhibitSpots[index];
      return <group key={project.id} position={p} rotation-y={yaw}
        onClick={event => { event.stopPropagation(); onProject(project); }}>
        <Block p={[0, -0.05, -0.04]} s={[2.35, 3.34, 0.10]} c={project.color} />
        <Block p={[0, 1.21, 0.12]} s={[1.38, 0.045, 0.24]} c="#c9ad74" />
        <FramedImage src={project.image || '/exhibits/' + project.id + '.webp'} width={1.83} height={1.14} />
        <Plaque p={[0, -0.93, 0.03]} width={1.47} height={0.38} title={project.name} subtitle={project.category} />
      </group>;
    })}
    <group position={[4.09, 2.05, -8.78]}>
      <FramedImage src={owner.portrait || undefined} width={1.2} height={1.5} />
      <Plaque p={[0, -1.04, 0.04]} title={owner.name} subtitle="Artist & engineer" width={1.38} height={0.28} />
    </group>
    <group position={[1.48, 2.04, -8.78]}>
      <FramedImage src={owner.paintings[0]?.src} width={1.32} height={1.46} />
      <Plaque p={[0, 0, 0.13]} title={owner.paintings[0]?.title || 'Canvas reserved'} width={1.03} height={0.25} />
    </group>
    <Plaque p={[2.62, 3.82, -8.81]} title="The Courtyard" subtitle="About the artist" width={2.4} height={0.55} color="#c5a377" />
    {skills.map((skill, index) => <group key={skill.title} position={[13.86, 2.20, -7.35 + index * 3.1]} rotation-y={-Math.PI / 2}>
      <Block p={[0, -0.09, -0.006]} s={[2.63, 3.33, 0.1]} c={index % 2 ? '#8b5040' : '#496455'} />
      <Plaque p={[0, 0.1, 0.089]} title={skill.title} subtitle={skill.detail} width={2.01} height={0.87} />
    </group>)}
    <Plaque p={[10.4, 3.14, 8.98]} yaw={Math.PI} title="Craft Gallery" subtitle="Studies, work and practice" width={2.55} height={0.54} />
    {journey.map((item, index) => <group key={item.title} position={[6.16, 2.12, -7.3 + index * 3.4]} rotation-y={Math.PI / 2}>
      <Block p={[0, 0, 0]} s={[2.55, 2.88, 0.095]} c="#bd906b" />
      <Plaque p={[0, 0.36, 0.073]} title={item.title} subtitle={item.entries[0]?.name} width={1.95} height={0.61} />
    </group>)}
  </>;
}
