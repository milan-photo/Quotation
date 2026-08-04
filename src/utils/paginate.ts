import type { AppState, EventDay } from '../types';

const A4_HEIGHT_PX = 1123;
const MARGIN_TOP = 57;      // 15mm outer padding
const MARGIN_BOTTOM = 30;   // 8mm outer padding
const HEADER_H = 82;        // 65px div + 11pt padding-bottom + 1.6pt border
const HEADER_GAP = 16;      // 12pt margin-bottom
const FOOTER_H = 95;        // detailed footer (owner + address + instagram)
const FOOTER_GAP = 10;      // buffer between content and footer
const SAFETY_BUFFER = 20;   // guaranteed free space above the footer

export const BODY_AVAIL =
  A4_HEIGHT_PX - MARGIN_TOP - HEADER_H - HEADER_GAP - FOOTER_H - FOOTER_GAP - MARGIN_BOTTOM - SAFETY_BUFFER;

// Gaps between content blocks (pt values from QuotationPage)
export const DAY_GAP = 12;        // 9pt between day sections
export const SECTION_MARGIN = 15; // 11pt above amount / below client

// Fallback height estimates (only used until real DOM measurements arrive)
const CLIENT_H = 150;
const AMOUNT_H = 120;
const DAY_BASE_H = 110;
const DAY_ITEM_H = 46;

export interface Measurements {
  clientH: number | null;
  dayH: number[];
  amountH: number | null;
}

export interface PageContent {
  dayIndices: number[];
  showClient: boolean;
  showAmount: boolean;
  isLastPage?: boolean;
}

export function dayHasEnabledItems(day: EventDay): boolean {
  if (day.type === 'live-setup') {
    return day.liveSetupItems.some((i) => i.enabled);
  }
  return day.preProduction.some((i) => i.enabled) || day.postProduction.some((i) => i.enabled);
}

function estimateDayHeight(day: EventDay): number {
  if (day.type === 'live-setup') {
    const liveItems = day.liveSetupItems.filter((i) => i.enabled).length;
    const hasNotes = !!day.liveSetupNotes;
    return DAY_BASE_H + liveItems * DAY_ITEM_H + (hasNotes ? 60 : 0);
  }

  const pre = day.preProduction.filter((i) => i.enabled).length;
  const post = day.postProduction.filter((i) => i.enabled).length;
  const items = Math.max(pre, post, 1);
  return DAY_BASE_H + items * DAY_ITEM_H;
}

export function paginate(state: AppState, measurements?: Measurements): PageContent[] {
  const { eventDays, clientDetails, totalAmount, advanceAmount, hardDiskIncluded } = state;
  const hasClient = !!(clientDetails.name || clientDetails.mobile || clientDetails.address || clientDetails.eventDate || clientDetails.quotationDate);
  const hasAmount = totalAmount != null && totalAmount > 0;

  // Only days with at least one enabled item produce visible sections
  const activeDays: EventDay[] = [];
  const activeOrigIdx: number[] = [];
  eventDays.forEach((d, i) => {
    if (dayHasEnabledItems(d)) {
      activeDays.push(d);
      activeOrigIdx.push(i);
    }
  });

  const clientH = measurements?.clientH ?? (hasClient ? CLIENT_H : 0);
  const amountH =
    measurements?.amountH ??
    (hasAmount
      ? AMOUNT_H + (hardDiskIncluded ? 22 : 0) + (advanceAmount != null && advanceAmount > 0 ? 25 : 0)
      : 0);
  const dayH = activeDays.map((d, i) => measurements?.dayH[i] ?? estimateDayHeight(d));

  const pages: PageContent[] = [];
  let curDays: number[] = []; // indices into activeDays
  let used = 0;

  const flush = () => {
    if (curDays.length === 0) return;
    const isFirst = pages.length === 0;
    pages.push({
      dayIndices: curDays.map((di) => activeOrigIdx[di]),
      showClient: isFirst && hasClient,
      showAmount: false,
    });
    curDays = [];
    used = 0;
  };

  // Pack day sections using measured heights
  for (let i = 0; i < activeDays.length; i++) {
    const addClient = pages.length === 0 && curDays.length === 0 && hasClient ? clientH + SECTION_MARGIN : 0;
    const gap = curDays.length > 0 ? DAY_GAP : 0;
    const needed = dayH[i] + gap + addClient;

    if (curDays.length > 0 && used + needed > BODY_AVAIL) {
      flush();
      const reClient = pages.length === 0 && hasClient ? clientH + SECTION_MARGIN : 0;
      curDays = [i];
      used = dayH[i] + reClient;
    } else {
      curDays.push(i);
      used += needed;
    }
  }
  flush();

  // Empty-state page (no days) so the preview still shows something
  if (pages.length === 0 && (hasClient || hasAmount || eventDays.length === 0)) {
    pages.push({ dayIndices: [], showClient: hasClient, showAmount: false });
  }

  // Try to fit the amount section on the last content page; otherwise give it its own page
  if (hasAmount && pages.length > 0) {
    const lastPage = pages[pages.length - 1];
    let lastPageUsed = 0;
    for (let i = 0; i < lastPage.dayIndices.length; i++) {
      const pos = activeOrigIdx.indexOf(lastPage.dayIndices[i]);
      lastPageUsed += pos >= 0 ? dayH[pos] : 0;
      if (i > 0) lastPageUsed += DAY_GAP;
    }
    if (lastPage.showClient) lastPageUsed += clientH + SECTION_MARGIN;

    const amountNeeded = amountH + (lastPageUsed > 0 ? SECTION_MARGIN : 0);
    if (BODY_AVAIL - lastPageUsed >= amountNeeded) {
      lastPage.showAmount = true;
    } else {
      pages.push({ dayIndices: [], showClient: false, showAmount: true });
    }
  }

  // Always append the brand closing page
  pages.push({ dayIndices: [], showClient: false, showAmount: false, isLastPage: true });

  return pages;
}
