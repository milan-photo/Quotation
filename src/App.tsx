import { useState, useCallback } from 'react';
import type { AppState, ClientDetails, FooterDetails } from './types';
import { PRE_PRODUCTION_ITEMS, POST_PRODUCTION_ITEMS, LIVE_SETUP_ITEMS, createLineItem, DEFAULT_FOOTER } from './constants';
import FormView from './components/FormView';
import Preview from './components/Preview';

function toTitleCase(value: string): string {
  return value.replace(/[A-Za-z][A-Za-z']*/g, (word) => (
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  ));
}

function formatClientValue(field: keyof ClientDetails, value: string): string {
  return (field === 'mobile' || field === 'eventDate' || field === 'quotationDate') ? value : toTitleCase(value);
}

export default function App() {
  const [view, setView] = useState<'form' | 'preview'>('form');
  const [state, setState] = useState<AppState>(() => ({
    clientDetails: { name: '', mobile: '', address: '', eventDate: '', quotationDate: (() => { const d = new Date(); return `${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()}`; })() },
    footerDetails: { ...DEFAULT_FOOTER },
    eventDays: [],
    totalAmount: null,
    advanceAmount: null,
    hardDiskIncluded: false,
  }));

  const updateClient = useCallback((field: keyof ClientDetails, value: string) => {
    setState((prev) => ({
      ...prev,
      clientDetails: { ...prev.clientDetails, [field]: formatClientValue(field, value) },
    }));
  }, []);

  const updateFooter = useCallback((field: keyof FooterDetails, value: string | boolean) => {
    setState((prev) => ({
      ...prev,
      footerDetails: { ...prev.footerDetails, [field]: value },
    }));
  }, []);

  const addEventDay = useCallback((label: string) => {
    setState((prev) => {
      const dayNum = prev.eventDays.length + 1;
      const dayLabel = toTitleCase(label || `Day ${dayNum}`);
      const isLiveSetup = label === 'Live Setup';

      const day = {
        id: `day-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: dayLabel,
        type: isLiveSetup ? 'live-setup' as const : 'standard' as const,
        preProduction: isLiveSetup ? [] : PRE_PRODUCTION_ITEMS.map(createLineItem),
        postProduction: isLiveSetup ? [] : POST_PRODUCTION_ITEMS.map(createLineItem),
        liveSetupItems: isLiveSetup
          ? LIVE_SETUP_ITEMS.map((t) => ({ ...createLineItem(t), enabled: true }))
          : [],
        liveSetupNotes: '',
      };
      return { ...prev, eventDays: [...prev.eventDays, day] };
    });
  }, []);

  const removeEventDay = useCallback((dayId: string) => {
    setState((prev) => ({
      ...prev,
      eventDays: prev.eventDays.filter((d) => d.id !== dayId),
    }));
  }, []);

  const updateEventDayLabel = useCallback((dayId: string, label: string) => {
    setState((prev) => ({
      ...prev,
      eventDays: prev.eventDays.map((d) =>
        d.id === dayId ? { ...d, label: toTitleCase(label) } : d
      ),
    }));
  }, []);

  const toggleItem = useCallback(
    (dayId: string, side: 'preProduction' | 'postProduction', itemId: string) => {
      setState((prev) => ({
        ...prev,
        eventDays: prev.eventDays.map((d) =>
          d.id === dayId
            ? {
                ...d,
                [side]: d[side].map((i) =>
                  i.id === itemId ? { ...i, enabled: !i.enabled } : i
                ),
              }
            : d
        ),
      }));
    },
    []
  );

  const updateItemQuantity = useCallback(
    (dayId: string, side: 'preProduction' | 'postProduction' | 'liveSetup', itemId: string, qty: number) => {
      setState((prev) => ({
        ...prev,
        eventDays: prev.eventDays.map((d) => {
          if (d.id !== dayId) return d;

          if (side === 'liveSetup') {
            return {
              ...d,
              liveSetupItems: d.liveSetupItems.map((i) =>
                i.id === itemId ? { ...i, quantity: Math.max(1, qty) } : i
              ),
            };
          }

          return {
            ...d,
            [side]: d[side].map((i) =>
              i.id === itemId ? { ...i, quantity: Math.max(1, qty) } : i
            ),
          };
        }),
      }));
    },
    []
  );

  const updateItemNotes = useCallback(
    (dayId: string, side: 'preProduction' | 'postProduction', itemId: string, notes: string) => {
      setState((prev) => ({
        ...prev,
        eventDays: prev.eventDays.map((d) =>
          d.id === dayId
            ? {
                ...d,
                [side]: d[side].map((i) =>
                  i.id === itemId ? { ...i, notes } : i
                ),
              }
            : d
        ),
      }));
    },
    []
  );

  const updateItemDays = useCallback(
    (dayId: string, side: 'preProduction' | 'postProduction', itemId: string, days: number) => {
      setState((prev) => ({
        ...prev,
        eventDays: prev.eventDays.map((d) =>
          d.id === dayId
            ? {
                ...d,
                [side]: d[side].map((i) =>
                  i.id === itemId ? { ...i, days: Math.max(0, days) } : i
                ),
              }
            : d
        ),
      }));
    },
    []
  );

  const updateLiveSetupNotes = useCallback(
    (dayId: string, notes: string) => {
      setState((prev) => ({
        ...prev,
        eventDays: prev.eventDays.map((d) =>
          d.id === dayId ? { ...d, liveSetupNotes: notes } : d
        ),
      }));
    },
    []
  );

  const setAmount = useCallback((amount: number | null) => {
    setState((prev) => ({ ...prev, totalAmount: amount }));
  }, []);

  const setAdvanceAmount = useCallback((amount: number | null) => {
    setState((prev) => ({ ...prev, advanceAmount: amount }));
  }, []);

  const setHardDiskIncluded = useCallback((included: boolean) => {
    setState((prev) => ({ ...prev, hardDiskIncluded: included }));
  }, []);

  const resetAll = useCallback(() => {
    setState({
    clientDetails: { name: '', mobile: '', address: '', eventDate: '', quotationDate: (() => { const d = new Date(); return `${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()}`; })() },
      footerDetails: { ...DEFAULT_FOOTER },
      eventDays: [],
      totalAmount: null,
      advanceAmount: null,
      hardDiskIncluded: false,
    });
  }, []);

  const loadSample = useCallback(() => {
    const makeDay = (label: string, preEnabled: string[], postEnabled: string[]) => ({
      id: `sample-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      type: 'standard' as const,
      preProduction: PRE_PRODUCTION_ITEMS.map((t) => ({
        ...createLineItem(t),
        enabled: preEnabled.includes(t.id),
      })),
      postProduction: POST_PRODUCTION_ITEMS.map((t) => ({
        ...createLineItem(t),
        enabled: postEnabled.includes(t.id),
      })),
      liveSetupItems: [],
      liveSetupNotes: '',
    });

    setState({
      clientDetails: {
        name: 'Rahul & Priya',
        mobile: '+91 9876543210',
        address: 'Rajkot, Gujarat',
        eventDate: '15-12-2025',
        quotationDate: (() => { const d = new Date(); return `${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()}`; })(),
      },
      footerDetails: { ...DEFAULT_FOOTER },
      eventDays: [
        makeDay('Wedding Day', ['cinematographer', 'candid-photographer', 'drone'], ['reels', 'cinematic-highlight', 'edited-photos-story']),
        makeDay('Reception', ['traditional-photographer', 'live-setup'], ['same-day-highlight']),
      ],
      totalAmount: 150000,
      advanceAmount: 50000,
      hardDiskIncluded: false,
    });

    setView('preview');
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {view === 'form' ? (
        <FormView
          state={state}
          onUpdateClient={updateClient}
          onUpdateFooter={updateFooter}
          onAddEventDay={addEventDay}
          onRemoveEventDay={removeEventDay}
          onUpdateEventDayLabel={updateEventDayLabel}
          onToggleItem={toggleItem}
          onUpdateItemQuantity={updateItemQuantity}
          onUpdateItemNotes={updateItemNotes}
          onUpdateItemDays={updateItemDays}
          onUpdateLiveSetupNotes={updateLiveSetupNotes}
          onSetAmount={setAmount}
          onSetAdvanceAmount={setAdvanceAmount}
          onSetHardDiskIncluded={setHardDiskIncluded}
          onReset={resetAll}
          onPreview={() => setView('preview')}
          onLoadSample={loadSample}
        />
      ) : (
        <Preview state={state} onBack={() => setView('form')} />
      )}
    </div>
  );
}
