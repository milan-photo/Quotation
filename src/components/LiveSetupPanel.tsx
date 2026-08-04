import type { LineItem } from '../types';
import QuantityStepper from './QuantityStepper';

interface Props {
  dayId: string;
  items: LineItem[];
  notes: string;
  onQuantity: (dayId: string, side: 'liveSetup', itemId: string, qty: number) => void;
  onNotes: (dayId: string, notes: string) => void;
}

export default function LiveSetupPanel({
  dayId,
  items,
  notes,
  onQuantity,
  onNotes,
}: Props) {
  return (
    <div className="flex-1 p-4 bg-[#fbfaf7]/55">
      {items.map((item) => (
        <div
          key={item.id}
          className="mb-3 rounded-lg border border-[#b99a5b] bg-white shadow-sm px-3 py-2"
        >
          <div className="flex items-center gap-2">
            <span className="text-sm flex-1 select-none text-[#263128] font-medium">{item.label}</span>
            <QuantityStepper
              value={item.quantity}
              onChange={(qty) => onQuantity(dayId, 'liveSetup', item.id, qty)}
            />
          </div>
        </div>
      ))}

      <div className="mt-4">
        <label className="text-xs font-bold text-[#8a8b55] uppercase mb-2 block">
          Custom Notes
        </label>
        <textarea
          value={notes}
          onChange={(e) => onNotes(dayId, e.target.value)}
          placeholder="Add any additional notes here..."
          rows={3}
          className="w-full px-3 py-2 border border-[#d8d1c0] rounded-lg bg-white text-sm text-[#263128] placeholder:text-[#a2a696] focus:ring-2 focus:ring-[#b99a5b]/30 focus:border-[#b99a5b] outline-none transition resize-none"
        />
      </div>
    </div>
  );
}
