import type { EventDay, ClientDetails, FooterDetails } from '../types';
import { BRAND } from '../constants';
import { dayHasEnabledItems } from '../utils/paginate';
import { glassPanel } from './blockStyles';
import ClientSection from './ClientSection';
import DaySection from './DaySection';
import AmountSection from './AmountSection';
import FooterPreview from './FooterPreview';
import SimpleFooter from './SimpleFooter';

interface Props {
  days: EventDay[];
  clientDetails: ClientDetails;
  footerDetails: FooterDetails;
  showClient: boolean;
  showAmount: boolean;
  amount: number | null;
  advanceAmount: number | null;
  hardDiskIncluded?: boolean;
  pageNumber: number;
  totalPages: number;
  showDetailedFooter?: boolean;
  bgImage?: string;
}

const C = BRAND.colors;

function hasClientData(c: ClientDetails): boolean {
  return !!(c.name || c.mobile || c.address || c.eventDate || c.quotationDate);
}

export default function QuotationPage({
  days,
  clientDetails,
  footerDetails,
  showClient,
  showAmount,
  amount,
  advanceAmount,
  hardDiskIncluded,
  pageNumber,
  totalPages,
  showDetailedFooter,
  bgImage,
}: Props) {
  const visibleDays = days.filter(dayHasEnabledItems);

  return (
    <div
      style={{
        width: '210mm',
        height: '297mm',
        padding: '15mm 13mm 8mm',
        fontFamily: '"Segoe UI", Arial, sans-serif',
        fontSize: '10pt',
        color: C.text,
        lineHeight: 1.45,
        backgroundColor: C.paper,
        backgroundImage: `url(${bgImage || BRAND.backgroundPath})`,
        backgroundPosition: 'center',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        position: 'relative',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minHeight: 0,
        }}
      >
        <header
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            gap: '14pt',
            paddingBottom: '11pt',
            marginBottom: '12pt',
            borderBottom: `1.6pt solid ${C.accent}`,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '-15mm',
              bottom: 0,
              background: 'linear-gradient(90deg, transparent 5%, rgba(185,154,91,0.035) 15%, rgba(185,154,91,0.14) 25%, rgba(185,154,91,0.28) 35%, rgba(185,154,91,0.42) 44%, rgba(185,154,91,0.45) 50%, rgba(185,154,91,0.42) 56%, rgba(185,154,91,0.28) 65%, rgba(185,154,91,0.14) 75%, rgba(185,154,91,0.035) 85%, transparent 95%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '-15mm',
              bottom: 0,
              pointerEvents: 'none',
            }}
          />
          <div style={{ position: 'relative', zIndex: 2, flex: 1, height: '65px' }} />
        </header>

        <main style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
          {showClient && hasClientData(clientDetails) && (
            <div style={{ marginBottom: '11pt' }}>
              <ClientSection clientDetails={clientDetails} />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '9pt' }}>
            {!showAmount && visibleDays.length === 0 && (
              <section style={{ ...glassPanel, padding: '18pt', textAlign: 'center' }}>
                <div
                  style={{
                    fontFamily: 'Georgia, "Times New Roman", serif',
                    fontSize: '17pt',
                    color: C.primary,
                    fontWeight: 700,
                  }}
                >
                  Services will appear here
                </div>
              </section>
            )}

            {visibleDays.map((day) => (
              <DaySection key={day.id} day={day} />
            ))}
          </div>

          {showAmount && (
            <div style={{ marginTop: '11pt' }}>
              <AmountSection
                amount={amount}
                advanceAmount={advanceAmount}
                hardDiskIncluded={hardDiskIncluded}
              />
            </div>
          )}
        </main>

        {showDetailedFooter ? (
          <FooterPreview footer={footerDetails} pageNumber={pageNumber} totalPages={totalPages} />
        ) : (
          <SimpleFooter pageNumber={pageNumber} totalPages={totalPages} />
        )}
      </div>
    </div>
  );
}
