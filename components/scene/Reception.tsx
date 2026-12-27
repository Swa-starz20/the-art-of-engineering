import { useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Group, MathUtils, type MeshBasicMaterial } from 'three';
import { useImageTexture } from './Displays';
import { Block, ContactShade, Plaque } from './objects';

export type CardName = 'Résumé' | 'GitHub' | 'LinkedIn' | 'Email';
const arrivals: CardName[] = ['Résumé', 'GitHub', 'LinkedIn'];
const departures: CardName[] = ['Email', 'GitHub', 'LinkedIn'];
const brass = '#bd9f66';
const wood = '#6a4b35';

export function Reception({ time, reduced, onCard }: {
  time: RefObject<number>; reduced: boolean; onCard: (name: CardName) => void;
}) {
  const character = useRef<Group>(null);
  const contactCards = useRef<Group>(null);
  const handover = useRef(0);
  const idle = useImageTexture('/scene/attendant.webp');
  const presentation = useImageTexture('/scene/attendant-presenting.webp');
  const gesture = useRef<MeshBasicMaterial>(null);
  const resting = useRef<MeshBasicMaterial>(null);
  const invalidate = useThree(state => state.invalidate);

  useFrame(({ camera }, delta) => {
    const destination = MathUtils.smoothstep(time.current, 3.77, 3.995);
    const next = reduced ? destination : MathUtils.damp(handover.current, destination, 6, Math.min(delta, 0.09));
    handover.current = Math.abs(next - destination) < 0.0015 ? destination : next;
    if (handover.current !== destination) invalidate();
    const amount = handover.current;
    if (character.current) {
      const towardsVisitor = Math.atan2(camera.position.x - 0.75, Math.max(1.7, camera.position.z - 1.89));
      character.current.rotation.y = MathUtils.clamp(towardsVisitor, -0.59, 0.59);
      character.current.position.z = 1.89 + amount * 0.14;
      character.current.position.y = 1.234 + amount * 0.10;
      character.current.rotation.x = amount * 0.028;
    }
    const pose = presentation ? MathUtils.smoothstep(amount, 0.18, 0.76) : 0;
    if (resting.current) resting.current.opacity = 1 - pose;
    if (gesture.current) gesture.current.opacity = pose;
    if (contactCards.current) {
      const extension = MathUtils.smoothstep(amount, 0.09, 0.92);
      contactCards.current.visible = amount > 0.048;
      contactCards.current.position.set(0.71 + extension * 0.31, 1.181 + extension * 0.073, 2.09 + extension * 0.48);
      contactCards.current.rotation.y = -0.06 + extension * 0.37;
    }
  });

  return <>
    <group position={[0.68, 0, 2.69]}>
      <ContactShade p={[0, 0.017, 0]} width={3.61} depth={1.83} opacity={0.42} />
      <Block p={[0, 0.47, 0]} s={[2.90, 0.9, 1.06]} c={wood} finish="teak" shadow />
      <Block p={[0, 0.963, 0]} s={[3.07, 0.146, 1.20]} c="#a3835f" finish="sandstone" shadow />
      <Block p={[0, 1.045, 0]} s={[3.04, 0.035, 1.19]} c="#c5ad8d" finish="sandstone" />
      <Block p={[0, 0.11, 0.552]} s={[2.92, 0.18, 0.065]} c="#93744d" finish="brass" />
      <Block p={[0, 0.826, 0.553]} s={[2.92, 0.039, 0.059]} c={brass} finish="brass" />
      {Array.from({ length: 27 }, (_, i) => <Block key={i} p={[-1.405 + i * 0.108, 0.49, 0.556]}
        s={[0.068, 0.636, 0.07]} c={i % 3 === 0 ? '#83624a' : '#79573d'} finish="teak" />)}
      <Plaque p={[0, 0.514, 0.609]} title="Reception" width={1.24} height={0.29} color="#d5bd93" />
      <Block p={[-1.02, 1.081, -0.20]} s={[0.31, 0.034, 0.24]} c="#413d32" />
      <Block p={[-1.02, 1.174, -0.28]} s={[0.46, 0.29, 0.035]} c="#444136" yaw={-0.18} />
      {arrivals.map((name, index) => <group key={name} position={[-0.6 + index * 0.55, 1.129, 0.35]} rotation-x={-0.86}>
        <Plaque p={[0, 0, 0]} title={name} width={0.45} height={0.25} color={index === 0 ? '#ebd4a5' : '#e6dac2'}
          onClick={event => { event.stopPropagation(); if (event.nativeEvent.button === 0 && time.current < 0.49) onCard(name); }} />
      </group>)}
    </group>
    <group ref={character} position={[0.75, 1.234, 1.89]}>
      {idle && <mesh renderOrder={3}>
        <planeGeometry args={[0.75, 1.125]} />
        <meshBasicMaterial ref={resting} map={idle} color="#f4e9d8" transparent alphaTest={0.1} toneMapped={false} depthWrite={false} />
      </mesh>}
      {presentation && <mesh position-z={0.005} renderOrder={4}>
        <planeGeometry args={[0.75, 1.125]} />
        <meshBasicMaterial ref={gesture} map={presentation} color="#f4e9d8" transparent opacity={0} alphaTest={0.1} toneMapped={false} depthWrite={false} />
      </mesh>}
    </group>
    <group ref={contactCards} visible={false}>
      <Block p={[0, -0.109, -0.026]} s={[1.38, 0.029, 0.33]} c={wood} finish="teak" />
      <Block p={[0, -0.092, 0.131]} s={[1.40, 0.026, 0.034]} c={brass} finish="brass" />
      {departures.map((name, index) => <group key={name} position={[(index - 1) * 0.46, index === 1 ? 0.041 : 0, index === 1 ? 0.044 : 0]}
        rotation-z={(1 - index) * 0.07}>
        <Plaque p={[0, 0, 0]} title={name} width={0.428} height={0.23} color={index === 1 ? '#e9d2a7' : '#f0e4cc'}
          onClick={event => { event.stopPropagation(); if (event.nativeEvent.button === 0 && time.current > 3.77) onCard(name); }} />
      </group>)}
    </group>
  </>;
}
