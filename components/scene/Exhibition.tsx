'use client';

import { Component, useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { AdaptiveDpr } from '@react-three/drei/core/AdaptiveDpr';
import { MathUtils, Object3D, PCFShadowMap, PerspectiveCamera } from 'three';
import { cameraPose, distanceAt, isInProjectGallery, stopAt, stops, timeAt, tourLength, type TourInput } from '../../lib/route';
import type { Project } from '../../lib/content';
import { Building } from './Building';
import { Displays } from './Displays';
import { Reception, type CardName } from './Reception';
import type { Position } from './objects';

type Props = {
  input: RefObject<TourInput>;
  reduced: boolean;
  mobile: boolean;
  onTravel: (distance: number, time: number) => void;
  onProject: (project: Project) => void;
  onJourney: () => void;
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

function GallerySpot({ position, aim, intensity }: { position: Position; aim: Position; intensity: number }) {
  const target = useMemo(() => new Object3D(), []);
  return <>
    <primitive object={target} position={aim} />
    <spotLight position={position} target={target} color="#fff2d9" intensity={intensity} angle={0.52} penumbra={0.86} distance={8} />
  </>;
}

function CameraRide({ input, reduced, mobile, onTravel, onReady, onUnavailable, onProject, onJourney, onCard }: Props) {
  const position = useRef({ distance: input.current.distance, velocity: 0, yaw: 0.33, pitch: -0.04 });
  const manual = useRef<{ yaw: number; pitch: number } | null>(null);
  const time = useRef(0);
  const rendered = useRef(false);
  const expectingFrame = useRef(false);
  const budget = useRef({ frames: 0, seconds: 0, sustained: 0 });
  const { camera: viewCamera, gl, invalidate, performance, size } = useThree();

  useEffect(() => {
    if (!(viewCamera instanceof PerspectiveCamera) || size.height === 0) return;
    // Keep a complete framed exhibit in view on tall, narrow phone screens.
    const horizontal = MathUtils.degToRad(25);
    const vertical = MathUtils.radToDeg(2 * Math.atan(Math.tan(horizontal) * size.height / size.width));
    viewCamera.fov = mobile ? MathUtils.clamp(vertical, 63, 88) : 53;
    viewCamera.updateProjectionMatrix();
    invalidate();
  }, [invalidate, mobile, size.height, size.width, viewCamera]);

  useEffect(() => {
    const node = gl.domElement;
    const controls = input.current;
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = !mobile;
    controls.wake = invalidate;
    invalidate();

    const allowed = () => !controls.paused;
    controls.look = (dx, dy) => {
      if (!allowed()) return;
      const view = manual.current ?? { yaw: position.current.yaw, pitch: position.current.pitch };
      view.yaw = MathUtils.euclideanModulo(view.yaw + dx * 0.0059 + Math.PI, Math.PI * 2) - Math.PI;
      view.pitch = MathUtils.clamp(view.pitch - dy * 0.0052, -0.94, 0.94);
      manual.current = view;
      invalidate();
    };
    controls.recenter = () => { manual.current = null; invalidate(); };

    let drag: { id: number; x: number; y: number } | null = null;
    const start = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 2 || !allowed()) return;
      event.preventDefault();
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
      node.setPointerCapture(event.pointerId);
      node.classList.add('is-looking');
    };
    const move = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      controls.look?.(event.clientX - drag.x, event.clientY - drag.y);
      drag.x = event.clientX;
      drag.y = event.clientY;
    };
    const end = () => { drag = null; node.classList.remove('is-looking'); };
    const menu = (event: MouseEvent) => { if (allowed()) event.preventDefault(); };
    const lost = (event: Event) => { event.preventDefault(); onUnavailable('graphics'); };
    node.addEventListener('pointerdown', start);
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerup', end);
    node.addEventListener('pointercancel', end);
    node.addEventListener('lostpointercapture', end);
    node.addEventListener('contextmenu', menu);
    node.addEventListener('webglcontextlost', lost);
    return () => {
      controls.wake = controls.look = controls.recenter = null;
      node.removeEventListener('pointerdown', start);
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerup', end);
      node.removeEventListener('pointercancel', end);
      node.removeEventListener('lostpointercapture', end);
      node.removeEventListener('contextmenu', menu);
      node.removeEventListener('webglcontextlost', lost);
    };
  }, [gl, input, invalidate, mobile, onUnavailable]);

  useFrame(({ camera }, elapsed) => {
    const monitor = budget.current;
    if (expectingFrame.current && elapsed > 0.001 && document.visibilityState === 'visible') {
      monitor.frames++;
      monitor.seconds += Math.min(elapsed, 0.7);
      if (monitor.seconds > 1.7) {
        const fps = monitor.frames / monitor.seconds;
        monitor.sustained = fps < 13 ? monitor.sustained + 1 : 0;
        if (fps < 30) performance.regress();
        if (monitor.sustained >= 7) onUnavailable('performance');
        monitor.frames = 0;
        monitor.seconds = 0;
      }
    } else {
      monitor.frames = monitor.seconds = monitor.sustained = 0;
    }

    const dt = Math.min(elapsed, 0.16);
    const controls = input.current;
    const state = position.current;
    const jump = controls.jump;
    const destination = reduced
      ? distanceAt(stops[stopAt(timeAt(controls.distance))].time)
      : controls.distance;
    if (jump || !rendered.current) {
      state.distance = jump?.distance ?? destination;
      state.velocity = 0;
      manual.current = jump?.yaw === undefined ? null : { yaw: jump.yaw, pitch: -0.025 };
      controls.jump = null;
    } else if (controls.paused) {
      state.velocity = 0;
    } else if (reduced) {
      // Preserve a precisely located exhibit until the visitor scrolls again.
      state.distance = controls.distance === controls.actual ? state.distance : destination;
      state.velocity = 0;
    } else {
      const gap = destination - state.distance;
      const limit = 2.65;
      const desired = MathUtils.clamp(gap * 3.4, -limit, limit);
      state.velocity = MathUtils.damp(state.velocity, desired, 7.8, dt);
      const step = state.velocity * dt;
      if (Math.abs(gap) < 0.009 || (Math.sign(step) === Math.sign(gap) && Math.abs(step) > Math.abs(gap))) {
        state.distance = destination;
        state.velocity = 0;
      } else {
        state.distance = MathUtils.clamp(state.distance + step, 0, tourLength);
      }
    }

    const current = timeAt(state.distance);
    time.current = current;
    const { x, z, yaw } = cameraPose(current);
    const lift = 0.11 * (1 - MathUtils.smoothstep(Math.abs(current - 1), 0, 0.51));
    const phoneFraming = mobile ? 0.24 * (1 - MathUtils.smoothstep(Math.abs(current - 2), 0, 0.22)) : 0;
    const preferredYaw = manual.current?.yaw ?? (yaw - phoneFraming);
    const preferredPitch = manual.current?.pitch ?? (-0.04 + lift);
    const rotation = MathUtils.euclideanModulo(preferredYaw - state.yaw + Math.PI, Math.PI * 2) - Math.PI;
    if (reduced || jump || !rendered.current || manual.current) {
      state.yaw = preferredYaw;
      state.pitch = preferredPitch;
    } else {
      state.yaw += MathUtils.clamp(rotation * (1 - Math.exp(-7 * dt)), -1.42 * dt, 1.42 * dt);
      state.pitch = MathUtils.damp(state.pitch, preferredPitch, 6, dt);
    }
    camera.position.set(x, 1.67, z);
    camera.rotation.set(state.pitch, -state.yaw, 0, 'YXZ');

    if (controls.actual !== state.distance || !rendered.current) {
      controls.actual = state.distance;
      onTravel(state.distance, current);
    }
    expectingFrame.current = !controls.paused && !reduced && (
      Math.abs(state.distance - destination) > 0.008 || (!manual.current && Math.abs(rotation) > 0.003)
    );
    if (expectingFrame.current) invalidate();
    if (!rendered.current) {
      rendered.current = true;
      requestAnimationFrame(onReady);
    }
  }, -1);

  return <>
    <color attach="background" args={['#d5dedb']} />
    <fog attach="fog" args={['#cabba2', 36, 70]} />
    <hemisphereLight args={['#f1eddf', '#5f5345', 1.62]} />
    <directionalLight position={[-4, 11, 4]} color="#fff1d2" intensity={1.62} castShadow={!mobile}
      shadow-mapSize={[1536, 1536]} shadow-camera-left={-13} shadow-camera-right={13}
      shadow-camera-top={17} shadow-camera-bottom={-16} shadow-normalBias={0.032} shadow-bias={-0.00025} />
    <pointLight position={[-1.6, 3.55, 5.73]} color="#ffe4b0" intensity={30} distance={10} decay={2} />
    <pointLight position={[0.4, 4.15, -3.1]} color="#fff8ed" intensity={42} distance={13} decay={2} />
    <pointLight position={[0.5, 3.88, -17.6]} color="#ffedcb" intensity={31} distance={13} decay={2} />
    <pointLight position={[10.5, 3.9, -6]} color="#ffebc6" intensity={33} distance={13} decay={2} />
    <GallerySpot position={[2.72, 4.51, -6.15]} aim={[3.15, 2.0, -8.75]} intensity={44} />
    <GallerySpot position={[4.32, 4.21, -6.32]} aim={[5.85, 2.35, -6.68]} intensity={21} />
    {!mobile && <GallerySpot position={[4.70, 3.9, -6.78]} aim={[5.06, 1.87, -8.73]} intensity={24} />}
    {!mobile && <GallerySpot position={[11.58, 4.19, -6.18]} aim={[13.9, 2.0, -6.15]} intensity={30} />}
    <Building />
    <Displays onJourney={() => {
      if (stopAt(time.current) === 3 && !input.current.paused) onJourney();
    }} onProject={project => {
      if (isInProjectGallery(time.current) && !input.current.paused) onProject(project);
    }} />
    <Reception time={time} reduced={reduced} onCard={onCard} />
  </>;
}

export default function Exhibition(props: Props) {
  return <GraphicsBoundary onError={() => props.onUnavailable('graphics')}>
    <Canvas aria-hidden="true" frameloop="demand" dpr={props.mobile ? [0.72, 1.25] : [0.82, 1.5]}
      performance={{ min: 0.68, debounce: 1800 }}
      shadows={props.mobile ? false : { type: PCFShadowMap }}
      camera={{ fov: props.mobile ? 63 : 53, near: 0.068, far: 65, position: [-2.15, 1.67, 7.8] }}
      gl={{ antialias: !props.mobile, powerPreference: props.mobile ? 'low-power' : 'high-performance' }}>
      <AdaptiveDpr />
      <CameraRide {...props} />
    </Canvas>
  </GraphicsBoundary>;
}
