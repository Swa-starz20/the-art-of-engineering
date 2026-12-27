import { useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Group, MathUtils } from 'three';
import { Block, Plaque, Round } from './objects';

export type CardName = 'Résumé' | 'GitHub' | 'LinkedIn' | 'Email';
const arrivals: CardName[] = ['Résumé', 'GitHub', 'LinkedIn'];
const departures: CardName[] = ['Email', 'GitHub', 'LinkedIn'];
const coat = '#293a3b';
const skin = '#ac7454';
const handInk = '#693e36';
const brass = '#be9961';

export function Reception({ time, reduced, onCard }: {
  time: RefObject<number>; reduced: boolean; onCard: (name: CardName) => void;
}) {
  const character = useRef<Group>(null);
  const rightArm = useRef<Group>(null);
  const contactCards = useRef<Group>(null);
  const handover = useRef(0);
  const invalidate = useThree(state => state.invalidate);

  useFrame((_, delta) => {
    const destination = MathUtils.smoothstep(time.current, 3.77, 3.99);
    const next = reduced ? destination : MathUtils.damp(handover.current, destination, 8, Math.min(delta, 0.065));
    handover.current = Math.abs(next - destination) < 0.002 ? destination : next;
    if (handover.current !== destination) invalidate();
    const amount = handover.current;
    if (character.current) character.current.rotation.y = -0.18 + amount * 0.51;
    if (rightArm.current) rightArm.current.rotation.x = -amount * 1.39;
    if (contactCards.current) {
      contactCards.current.visible = amount > 0.075;
      contactCards.current.position.set(0.86 + amount * 0.32, 1.0 + amount * 0.56, 1.95 + amount * 0.54);
      contactCards.current.rotation.y = -0.12 + amount * 0.43;
      contactCards.current.scale.setScalar(Math.max(0.1, amount));
    }
  });

  return <>
    <group position={[0.68, 0, 2.69]}>
      <Block p={[0, 0.47, 0]} s={[2.9, 0.9, 1.06]} c="#714b37" shadow />
      <Block p={[0, 0.96, 0]} s={[3.03, 0.14, 1.16]} c="#9e7757" shadow />
      <Block p={[0, 1.041, 0]} s={[3.04, 0.031, 1.17]} c="#d4ae87" />
      <Block p={[0, 0.10, 0.55]} s={[2.93, 0.14, 0.038]} c={brass} />
      <Block p={[0, 0.81, 0.55]} s={[2.93, 0.045, 0.037]} c={brass} />
      {Array.from({ length: 34 }, (_, i) => <Block key={i} p={[-1.39 + i * 0.084, 0.46, 0.551]}
        s={[0.045, 0.61, 0.055]} c={i % 3 === 0 ? '#8d6147' : '#79523f'} />)}
      <Plaque p={[0, 0.495, 0.59]} title="Reception" width={1.18} height={0.28} color="#c7a67b" />
      <Block p={[-0.95, 1.083, -0.17]} s={[0.4, 0.039, 0.29]} c="#5a4337" />
      <Block p={[-0.95, 1.23, -0.25]} s={[0.37, 0.26, 0.037]} c="#494841" yaw={-0.12} />
      {arrivals.map((name, index) => <group key={name} position={[-0.59 + index * 0.54, 1.112, 0.35]} rotation-x={-0.94}>
        <Plaque p={[0, 0, 0]} title={name} width={0.43} height={0.25} color={index === 0 ? '#e9d4a6' : '#e6d8bc'}
          onClick={event => { event.stopPropagation(); if (time.current < 0.49) onCard(name); }} />
      </group>)}
    </group>
    <group ref={character} position={[0.78, 0, 1.75]}>
      <Round p={[0, 1.23, 0]} s={[0.227, 0.49, 0.129]} c={coat} />
      <Round p={[0, 1.47, 0.002]} s={[0.234, 0.220, 0.137]} c={coat} />
      <Round p={[0, 1.65, 0]} s={[0.069, 0.143, 0.070]} c={skin} capsule />
      <Round p={[0, 1.83, 0.008]} s={[0.132, 0.181, 0.118]} c={skin} />
      <Round p={[0, 1.90, -0.042]} s={[0.152, 0.145, 0.116]} c="#2d231e" />
      <Round p={[-0.086, 1.93, 0.070]} s={[0.06, 0.088, 0.065]} c="#2d231e" tilt={0.41} />
      <Round p={[0.112, 1.93, -0.002]} s={[0.035, 0.083, 0.07]} c="#2d231e" tilt={-0.41} />
      <Round p={[0, 1.79, -0.134]} s={[0.075, 0.074, 0.062]} c="#2d231e" />
      <Round p={[0, 1.815, 0.128]} s={[0.025, 0.042, 0.028]} c={skin} />
      {[-1, 1].map(side => <group key={side}>
        <Round p={[side * 0.127, 1.805, 0.001]} s={[0.022, 0.035, 0.023]} c={skin} />
        <Round p={[side * 0.127, 1.776, 0.021]} s={[0.014, 0.018, 0.014]} c={brass} />
        <Round p={[side * 0.052, 1.85, 0.117]} s={[0.018, 0.009, 0.007]} c="#2e241f" />
      </group>)}
      <Round p={[0, 1.766, 0.115]} s={[0.039, 0.009, 0.01]} c={handInk} />
      <Block p={[-0.028, 1.53, 0.127]} s={[0.045, 0.16, 0.019]} c="#d4c5aa" yaw={0.10} />
      <Block p={[0.04, 1.53, 0.127]} s={[0.045, 0.16, 0.019]} c="#d4c5aa" yaw={-0.10} />
      <Block p={[0.116, 1.42, 0.122]} s={[0.072, 0.033, 0.019]} c={brass} />
      <Round p={[-0.225, 1.30, 0.025]} s={[0.073, 0.225, 0.073]} c={coat} tilt={-0.15} />
      <Round p={[-0.23, 1.088, 0.13]} s={[0.056, 0.075, 0.057]} c={skin} />
      <group ref={rightArm} position={[0.202, 1.488, 0.022]}>
        <Round p={[0.024, -0.151, 0.029]} s={[0.068, 0.2, 0.069]} c={coat} tilt={0.14} />
        <Round p={[0.053, -0.426, 0.075]} s={[0.057, 0.186, 0.056]} c={coat} />
        <Round p={[0.053, -0.61, 0.095]} s={[0.061, 0.089, 0.043]} c={skin} />
      </group>
    </group>
    <group ref={contactCards} visible={false}>
      <Block p={[0, -0.15, -0.035]} s={[1.33, 0.038, 0.36]} c="#794a32" />
      <Block p={[0, -0.137, 0.148]} s={[1.34, 0.027, 0.026]} c={brass} />
      {departures.map((name, index) => <group key={name} position={[(index - 1) * 0.46, index === 1 ? 0.066 : 0, index === 1 ? 0.05 : 0]}
        rotation-z={(1 - index) * 0.11}>
        <Plaque p={[0, 0, 0]} title={name} width={0.42} height={0.26} color={index === 1 ? '#e9d2a7' : '#f0e4cc'}
          onClick={event => { event.stopPropagation(); onCard(name); }} />
      </group>)}
    </group>
  </>;
}
