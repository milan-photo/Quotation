import type { Ref } from 'react';
import { BRAND } from '../constants';
import { glassPanel } from './blockStyles';

const C = BRAND.colors;

interface Props {
  amount: number | null;
  advanceAmount: number | null;
  hardDiskIncluded?: boolean;
  innerRef?: Ref<HTMLDivElement>;
}

export default function AmountSection({ amount, advanceAmount, hardDiskIncluded, innerRef }: Props) {
  if (amount == null || amount <= 0) return null;

  return (
    <section
      ref={innerRef}
      style={{
        ...glassPanel,
        padding: '10pt 14pt',
        border: `1.2pt solid ${C.accent}`,
        background: 'rgba(247,241,227,0.86)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12pt',
        }}
      >
        <div>
          <div
            style={{
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: '14pt',
              color: C.primary,
              fontWeight: 700,
            }}
          >
            Package Cost
          </div>
          <div style={{ marginTop: '2pt', fontSize: '8.8pt', color: C.muted, fontWeight: 600 }}>
            Package amount for selected services
          </div>
        </div>
        <div
          style={{
            fontSize: '23pt',
            color: C.primary,
            fontWeight: 800,
            whiteSpace: 'nowrap',
          }}
        >
          {'\u20B9'} {amount.toLocaleString('en-IN')}
        </div>
      </div>
      {hardDiskIncluded && (
        <div
          style={{
            marginTop: '5pt',
            display: 'flex',
            alignItems: 'center',
            gap: '5pt',
            fontSize: '9.5pt',
            color: C.primary,
            fontWeight: 700,
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '10pt',
              height: '10pt',
              borderRadius: '2.5pt',
              background: C.primary,
              color: C.white,
              fontSize: '7.5pt',
              fontWeight: 800,
              lineHeight: 1,
            }}
          >
            {'\u2713'}
          </span>
          Hard Disk Included
        </div>
      )}
      {advanceAmount != null && advanceAmount > 0 && (
        <>
          <div
            style={{
              height: '0.5pt',
              background: C.line,
              marginTop: '7pt',
              marginBottom: '7pt',
            }}
          />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12pt',
            }}
          >
            <div
              style={{
                fontSize: '9pt',
                color: C.muted,
                fontWeight: 600,
              }}
            >
              Booking Confirmation Amount Received
            </div>
            <div
              style={{
                fontSize: '15pt',
                color: C.primary,
                fontWeight: 700,
                whiteSpace: 'nowrap',
              }}
            >
              {'\u20B9'} {advanceAmount.toLocaleString('en-IN')}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
