'use client';

import { Component, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { AdaptiveDpr } from '@react-three/drei/core/AdaptiveDpr';
import { MathUtils, PCFShadowMap } from 'three';
import { cameraPose } from '../../lib/route';
import type { Project } from '../../lib/content';
import { Building } from './Building';
import { Displays } from './Displays';
import { Reception, type CardName } from './Reception';

type Props = {
  progress: RefObject<number>;
  reduced: boolean;
  mobile: boolean;
  onProject: (project: Project) => void;
  onCard: (name: CardName) => void;
  onReady: () => void;
  onUnavailable: (reason: 'graphics' | 'performance') => void;
};

class GraphicsBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function CameraRide({ progress, reduced, mobile, onReady, onUnavailable, onProject, onCard }: Props) {
  const traveled = useRef(progress.current);
  const lastTarget = useRef(progress.current);
  const rendered = useRef(false);
  const expectingFrame = useRef(false);
  const target = useRef(0);
  const budget = useRef({ frames: 0, seconds: 0, sustained: 0 });
  const root = useThree();
  const { gl, invalidate, performance } = root;

  useEffect(() => {
    const node = gl.domElement;
    // Architecture and furniture are the only shadow casters. Reuse the same map as the camera moves.
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = !mobile;
    invalidate();
    const lost = (event: Event) => { event.preventDefault(); onUnavailable('graphics'); };
    node.addEventListener('webglcontextlost', lost);
    const redraw = () => invalidate();
    window.addEventListener('scroll', redraw, { passive: true });
    return () => {
      node.removeEventListener('webglcontextlost', lost);
      window.removeEventListener('scroll', redraw);
    };
  }, [gl, invalidate, mobile, onUnavailable]);

  useFrame(({ camera }, delta) => {
    const current = reduced ? Math.min(4, Math.floor(progress.current + 0.43)) : progress.current;
    const monitor = budget.current;
    // A scheduled movement frame can be slow. Discard the first frame after the gallery idles.
    if (expectingFrame.current && delta > 0.001 && document.visibilityState === 'visible') {
      monitor.frames++;
      monitor.seconds += Math.min(delta, 0.7);
      if (monitor.seconds > 1.7) {
        const fps = monitor.frames / monitor.seconds;
        monitor.sustained = fps < 16 ? monitor.sustained + 1 : 0;
        if (fps < 33) performance.regress();
        if (monitor.sustained >= 5) onUnavailable('performance');
        monitor.frames = 0;
        monitor.seconds = 0;
      }
    } else {
      monitor.frames = 0;
      monitor.seconds = 0;
      monitor.sustained = 0;
    }
    if (reduced || !rendered.current) traveled.current = current;
    else traveled.current = MathUtils.damp(traveled.current, current, 11, Math.min(delta, 0.065));
    if (Math.abs(traveled.current - current) < 0.0007) traveled.current = current;
    if (current !== lastTarget.current) {
      if (mobile) performance.regress();
      lastTarget.current = current;
    }
    target.current = traveled.current;
    const { x, z, yaw } = cameraPose(traveled.current);
    camera.position.set(x, 1.70, z);
    const courtyardLift = 0.13 * (1 - MathUtils.smoothstep(Math.abs(traveled.current - 1), 0, 0.53));
    camera.rotation.set(-0.062 + courtyardLift, -yaw, 0, 'YXZ');
    expectingFrame.current = traveled.current !== current;
    if (expectingFrame.current) invalidate();
    if (!rendered.current) {
      rendered.current = true;
      requestAnimationFrame(onReady);
    }
  });

  return <>
    <color attach="background" args={['#e3e9e5']} />
    <fog attach="fog" args={['#d9bea0', 28, 64]} />
    <hemisphereLight args={['#fff2da', '#737a63', 2.0]} />
    <directionalLight position={[-2, 9, 6]} color="#fff1d0" intensity={2.15} castShadow={!mobile}
      shadow-mapSize={[1024, 1024]} shadow-camera-left={-12} shadow-camera-right={12}
      shadow-camera-top={15} shadow-camera-bottom={-15} shadow-normalBias={0.028} shadow-bias={-0.0002} />
    <pointLight position={[-1.6, 3.4, 5.73]} color="#ffe4b0" intensity={34} distance={12} decay={2} />
    <pointLight position={[0.4, 4.15, -3.1]} color="#fff8e0" intensity={36} distance={16} decay={2} />
    <pointLight position={[0.5, 3.88, -16]} color="#ffddaa" intensity={31} distance={15} decay={2} />
    <pointLight position={[10.5, 3.9, -6]} color="#fff0cc" intensity={30} distance={16} decay={2} />
    <Building />
    <Displays onProject={project => {
      if (target.current >= 1.68 && target.current <= 2.73) onProject(project);
    }} />
    <Reception time={target} reduced={reduced} onCard={onCard} />
  </>;
}

export default function Exhibition(props: Props) {
  return <GraphicsBoundary onError={() => props.onUnavailable('graphics')}>
    <Canvas aria-hidden="true" frameloop="demand" dpr={props.mobile ? [0.72, 1] : [0.8, 1.55]}
      performance={{ min: 0.67, debounce: 1800 }}
      shadows={props.mobile ? false : { type: PCFShadowMap }}
      camera={{ fov: props.mobile ? 66 : 58, near: 0.068, far: 75, position: [-2.15, 1.70, 7.8] }}
      gl={{ antialias: !props.mobile, powerPreference: props.mobile ? 'low-power' : 'high-performance' }}>
      <AdaptiveDpr />
      <CameraRide {...props} />
    </Canvas>
  </GraphicsBoundary>;
}
