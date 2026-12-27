import type { SVGProps } from 'react';

const shapes = {
  arch: 'M3 21V11a9 9 0 0 1 18 0v10M7 21V11a5 5 0 0 1 10 0v10m-6 0V11a1 1 0 0 1 2 0v10M1 21h22',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
  left: 'M21 12H4m6 6-6-6 6-6',
  diagonal: 'M6 18 18 6M6 6h12v12',
  down: 'M12 4v16m-6-6 6 6 6-6',
  plan: 'M3 3h18v18H3zM3 10h8V3m4 7h6m-10 5v6',
  list: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M18 6 6 18',
  grid: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  paper: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7m-7 4h7',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  enter: 'M10 4h10v16H10M3 12h13m-4-4 4 4-4 4',
};

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: keyof typeof shapes }) {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={shapes[name]} /></svg>;
}
