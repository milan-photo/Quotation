import type { Ref } from 'react';
import type { EventDay, LineItem } from '../types';
import { BRAND } from '../constants';
import { glassPanel } from './blockStyles';

const C = BRAND.colors;

interface Props {
  day: EventDay;
  innerRef?: Ref<HTMLDivElement>;
}

function itemLabel(item: LineItem): string {
  return item.quantity > 1 ? `${item.label} (x${item.quantity})` : item.label;
}

function ServiceList({ title, items }: { title: string; items: LineItem[] }) {
  if (items.length === 0) return null;

  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div
        style={{
          fontSize: '8.8pt',
          color: C.olive,
          fontWeight: 800,
          textTransform: 'uppercase',
          marginBottom: '6pt',
        }}
      >
        {title}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1pt' }}>
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              padding: '2.5pt 0',
              borderBottom: `0.25pt solid ${C.line}`,
              breakInside: 'avoid',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '13pt', color: C.text, fontWeight: 650 }}>
                {itemLabel(item)}
              </div>
              {item.notes && (
                <div style={{ marginTop: '1pt', fontSize: '8.5pt', color: C.muted }}>
                  {item.notes}
                </div>
              )}
              {item.id === 'pre-wed-teaser' && item.days > 0 && (
                <div style={{ marginTop: '1pt', fontSize: '8.5pt', color: C.muted }}>
                  {item.days} Days to go photos
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DaySection({ day, innerRef }: Props) {
  const isLive = day.type === 'live-setup';
  const preItems = isLive ? [] : day.preProduction.filter((i) => i.enabled);
  const postItems = isLive ? [] : day.postProduction.filter((i) => i.enabled);
  const liveItems = isLive ? day.liveSetupItems.filter((i) => i.enabled) : [];
  const liveNotes = isLive ? day.liveSetupNotes : '';

  if (preItems.length === 0 && postItems.length === 0 && liveItems.length === 0) return null;

  return (
    <section ref={innerRef} style={{ ...glassPanel, overflow: 'hidden', breakInside: 'avoid' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10pt',
          padding: '8pt 11pt',
          background: `linear-gradient(90deg, ${C.primary}, #53613f)`,
          color: C.white,
        }}
      >
        <div
          style={{
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: '14pt',
            fontWeight: 700,
          }}
        >
          {day.label}
        </div>
      </div>

      {isLive ? (
        <div style={{ padding: '10pt 12pt 11pt' }}>
          <ServiceList title="Live Setup" items={liveItems} />
          {liveNotes && (
            <div style={{ marginTop: '8pt', padding: '6pt 8pt', background: '#f7f1e3', borderRadius: '4pt' }}>
              <div style={{ fontSize: '10pt', color: C.text, lineHeight: 1.5 }}>{liveNotes}</div>
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', gap: '13pt', padding: '10pt 12pt 11pt' }}>
          <ServiceList title="Team" items={preItems} />
          <ServiceList title="Output" items={postItems} />
        </div>
      )}
    </section>
  );
}
