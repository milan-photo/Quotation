import type { Ref } from 'react';
import type { ClientDetails } from '../types';
import { BRAND } from '../constants';
import { glassPanel } from './blockStyles';

const C = BRAND.colors;

interface Props {
  clientDetails: ClientDetails;
  innerRef?: Ref<HTMLDivElement>;
}

function DetailRow({ label, value }: { label: string; value: string }) {
  if (!value) return null;

  return (
    <div style={{ display: 'flex', gap: '8pt', alignItems: 'baseline' }}>
      <span
        style={{
          width: '78pt',
          flexShrink: 0,
          fontSize: '8.5pt',
          color: C.muted,
          fontWeight: 700,
        }}
      >
        {label}
      </span>
      <span style={{ fontSize: '10.5pt', color: C.text, fontWeight: 600 }}>{value}</span>
    </div>
  );
}

export default function ClientSection({ clientDetails, innerRef }: Props) {
  return (
    <section ref={innerRef} style={{ ...glassPanel, padding: '10pt 12pt' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: '14pt',
          alignItems: 'flex-start',
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: '14pt',
              color: C.primary,
              fontWeight: 700,
              marginBottom: '5pt',
            }}
          >
            Client & Event
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3pt 14pt' }}>
            <DetailRow label="Client" value={clientDetails.name} />
            <DetailRow label="Mobile" value={clientDetails.mobile} />
            <DetailRow label="Address" value={clientDetails.address} />
            <DetailRow label="Event Date" value={clientDetails.eventDate} />
            <DetailRow label="Quotation Date" value={clientDetails.quotationDate} />
          </div>
        </div>
      </div>
    </section>
  );
}
