import { useEffect, useMemo } from 'react';
import { CanvasTexture, SRGBColorSpace } from 'three';
import { Block } from './objects';

const symbols = {
  code: 'M22 22 9 34l13 12m25-24 13 12-13 12M37 16 32 52',
  window: 'M9 14h52v40H9zM9 25h52m-42-5h2m5 0h2m-11 13h14m-14 7h34m-34 7h23',
  server: 'M11 14h49v15H11zm0 24h49v15H11zm8-16h3m-3 24h3m19-24h11m-11 24h11',
  database: 'M13 19c0-6 10-10 22-10s22 4 22 10v31c0 6-10 10-22 10s-22-4-22-10zm0 0c0 6 10 10 22 10s22-4 22-10M13 34c0 6 10 10 22 10s22-4 22-10',
  network: 'M35 15v18m0 0L15 48m20-15 20 15M29 10h12v9H29zm0 18h12v9H29zM9 44h12v9H9zm40 0h12v9H49z',
  cloud: 'M19 51h33a10 10 0 0 0 1-20 16 16 0 0 0-31-3 12 12 0 0 0-3 23zm16-16v14m-6-7 6 7 6-7',
  shield: 'M35 10 55 18v17c0 10-7 19-20 25-13-6-20-15-20-25V18zm-9 25 6 6 12-13',
  terminal: 'M8 15h53v40H8zm10 12 8 7-8 7m16 0h16',
};

function lineWrap(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, width: number, spacing: number) {
  let line = '';
  for (const word of value.split(' ')) {
    if (line && ctx.measureText(line + ' ' + word).width > width) {
      ctx.fillText(line, x, y);
      line = word;
      y += spacing;
    } else line = line ? line + ' ' + word : word;
  }
  if (line) ctx.fillText(line, x, y);
  return y + spacing;
}

export function ExhibitPanel({ title, description, detail, icon, width = 1.47, height = 1.70, colour = '#244648' }: {
  title: string; description?: string; detail?: string; icon?: keyof typeof symbols; width?: number; height?: number; colour?: string;
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = Math.round(640 * height / width);
    const ctx = canvas.getContext('2d')!;
    const bottom = canvas.height;
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, 640, bottom);
    ctx.strokeStyle = '#c8aa75';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 604, bottom - 36);
    let y = 84;
    if (icon) {
      ctx.save();
      ctx.translate(55, 55);
      ctx.scale(1.58, 1.58);
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke(new Path2D(symbols[icon]));
      ctx.restore();
      y = 242;
    }
    const compact = height / width < 0.62;
    if (compact) y = 79;
    ctx.fillStyle = '#fff2da';
    ctx.font = compact ? '37px Georgia' : '55px Georgia';
    y = lineWrap(ctx, title, 48, y, 545, compact ? 44 : 64) + (compact ? 4 : 13);
    if (description) {
      ctx.fillStyle = '#e2c89a';
      ctx.font = compact ? '24px system-ui' : '32px system-ui';
      y = lineWrap(ctx, description, 48, y, 544, compact ? 33 : 42) + 10;
    }
    if (detail) {
      ctx.fillStyle = '#fff2da';
      ctx.font = '30px system-ui';
      lineWrap(ctx, detail, 48, y, 544, 39);
    }
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, [title, description, detail, icon, width, height, colour]);
  useEffect(() => () => texture.dispose(), [texture]);
  return <>
    <Block p={[0, 0, 0]} s={[width + 0.052, height + 0.052, 0.061]} c="#a78753" finish="brass" />
    <mesh position-z={0.032}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  </>;
}
