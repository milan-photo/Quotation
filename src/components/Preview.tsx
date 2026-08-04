import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { AppState } from '../types';
import { BRAND } from '../constants';
import { paginate, dayHasEnabledItems } from '../utils/paginate';
import type { Measurements } from '../utils/paginate';
import QuotationPage from './QuotationPage';
import LastPage from './LastPage';
import DownloadButton from './DownloadButton';
import ClientSection from './ClientSection';
import DaySection from './DaySection';
import AmountSection from './AmountSection';
import middleBg from '../../all_page_layout.png';

interface Props {
  state: AppState;
  onBack: () => void;
}

const PAGE_W_MM = 210;
const PAGE_H_MM = 297;
const PX_PER_MM = 96 / 25.4;
const PAGE_W_PX = PAGE_W_MM * PX_PER_MM;

function hasClientData(c: AppState['clientDetails']): boolean {
  return !!(c.name || c.mobile || c.address || c.eventDate || c.quotationDate);
}

function MeasureLayer({ state, onMeasured }: { state: AppState; onMeasured: (m: Measurements) => void }) {
  const clientRef = useRef<HTMLDivElement>(null);
  const amountRef = useRef<HTMLDivElement>(null);
  const dayRefs = useRef<(HTMLDivElement | null)[]>([]);

  const hasClient = hasClientData(state.clientDetails);
  const hasAmount = state.totalAmount != null && state.totalAmount > 0;
  const activeDays = state.eventDays.filter(dayHasEnabledItems);

  useLayoutEffect(() => {
    let cancelled = false;
    const read = () => {
      if (cancelled) return;
      onMeasured({
        clientH: hasClient && clientRef.current ? clientRef.current.offsetHeight : null,
        dayH: dayRefs.current.map((el) => (el ? el.offsetHeight : 0)),
        amountH: hasAmount && amountRef.current ? amountRef.current.offsetHeight : null,
      });
    };

    read();
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(read).catch(read);
    }
    const timer = window.setTimeout(read, 600);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [state, hasClient, hasAmount, onMeasured]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: -99999,
        top: 0,
        width: '210mm',
        padding: '15mm 13mm 8mm',
        boxSizing: 'border-box',
        visibility: 'hidden',
        pointerEvents: 'none',
        fontFamily: '"Segoe UI", Arial, sans-serif',
        fontSize: '10pt',
        color: BRAND.colors.text,
        lineHeight: 1.45,
      }}
    >
      {hasClient && (
        <div style={{ marginBottom: '11pt' }}>
          <ClientSection innerRef={clientRef} clientDetails={state.clientDetails} />
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '9pt' }}>
        {activeDays.map((day, i) => (
          <DaySection
            key={day.id}
            day={day}
            innerRef={(el) => {
              dayRefs.current[i] = el;
            }}
          />
        ))}
      </div>
      {hasAmount && (
        <div style={{ marginTop: '11pt' }}>
          <AmountSection
            innerRef={amountRef}
            amount={state.totalAmount}
            advanceAmount={state.advanceAmount}
            hardDiskIncluded={state.hardDiskIncluded}
          />
        </div>
      )}
    </div>
  );
}

export default function Preview({ state, onBack }: Props) {
  const [measurements, setMeasurements] = useState<Measurements | null>(null);
  const handleMeasured = useCallback((m: Measurements) => setMeasurements(m), []);
  const pages = useMemo(() => paginate(state, measurements ?? undefined), [state, measurements]);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [scale, setScale] = useState(1);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setScale(Math.min(1, entry.contentRect.width / PAGE_W_PX));
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, [measurements]);

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#eef4ef_0%,#f8fafc_46%,#edf1f5_100%)] py-6 sm:py-8 px-3 sm:px-4">
      <MeasureLayer state={state} onMeasured={handleMeasured} />

      {measurements === null ? (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#b99a5b] border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-[#6f7468]">Preparing preview...</p>
        </div>
      ) : (
        <div ref={wrapperRef} className="mx-auto" style={{ maxWidth: '220mm' }}>
          <div className="space-y-6">
            {pages.map((p, idx) => (
              <div
                key={idx}
                className="mx-auto"
                style={{
                  width: `${PAGE_W_MM * scale}mm`,
                  height: `${PAGE_H_MM * scale}mm`,
                  overflow: 'hidden',
                  boxShadow: '0 18px 50px rgba(38,49,40,0.18)',
                  borderRadius: '1.8mm',
                }}
              >
                <div
                  style={{
                    width: `${PAGE_W_MM}mm`,
                    height: `${PAGE_H_MM}mm`,
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                  }}
                >
                  <div ref={(el) => { pageRefs.current[idx] = el; }}>
                    {p.isLastPage ? (
                      <LastPage
                        footerDetails={state.footerDetails}
                        pageNumber={idx + 1}
                        totalPages={pages.length}
                      />
                    ) : (
                      <QuotationPage
                        days={p.dayIndices.map((i) => state.eventDays[i])}
                        clientDetails={state.clientDetails}
                        footerDetails={state.footerDetails}
                        showClient={p.showClient}
                        showAmount={p.showAmount}
                        amount={state.totalAmount}
                        advanceAmount={state.advanceAmount}
                        hardDiskIncluded={state.hardDiskIncluded}
                        pageNumber={idx + 1}
                        totalPages={pages.length}
                        showDetailedFooter={idx === 0}
                        bgImage={idx > 0 ? middleBg : undefined}
                      />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mt-6 rounded-lg border border-[#ded5bf] bg-white/85 px-4 py-3 shadow-sm backdrop-blur">
            <button
              onClick={onBack}
              className="inline-flex items-center justify-center gap-2 text-[#6f7468] hover:text-[#263128] transition text-sm font-semibold min-h-[42px] sm:min-h-0"
            >
              <span>{'\u2190'}</span>
              <span>Back to Edit</span>
            </button>
            <DownloadButton pageRefs={pageRefs} state={state} pageCount={pages.length} />
          </div>
        </div>
      )}
    </div>
  );
}
