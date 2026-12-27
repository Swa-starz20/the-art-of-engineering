'use client';
import { Icon } from '../../components/Icon';

export function PrintButton() {
  return <button className="outline small" onClick={() => window.print()}><Icon name="paper" />Print or save PDF</button>;
}
