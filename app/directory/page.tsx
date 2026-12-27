import type { Metadata } from 'next';
import { Directory } from '../../components/Content';

export const metadata: Metadata = { title: 'Portfolio directory | Swanand Buchake' };

export default function DirectoryPage() {
  return <Directory />;
}
