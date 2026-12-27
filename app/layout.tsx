import type { Metadata } from 'next';
import './styles.css';
import './immersive.css';

export const metadata: Metadata = {
  title: 'The Art of Engineering | Swanand Buchake',
  description: 'Walk through a contemporary Indian exhibition of software projects, engineering practice and a passion for painting.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
