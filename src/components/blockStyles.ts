import type { CSSProperties } from 'react';
import { BRAND } from '../constants';

const C = BRAND.colors;

export const glassPanel: CSSProperties = {
  background: 'rgba(255,255,255,0.82)',
  border: `0.8pt solid ${C.line}`,
  borderRadius: '7pt',
  boxShadow: '0 8pt 22pt rgba(38,49,40,0.08)',
};
