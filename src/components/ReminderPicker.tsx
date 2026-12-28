import { useState } from 'react';
import { Bell } from 'lucide-react';
import type { TaskReminder } from '@/types';

interface Props {
  value?: TaskReminder;
  closing?: boolean;
  onCancel: () => void;
  onDone: (reminder: TaskReminder) => void;
}

const OPTIONS = [
  { value: 0, label: 'Remind at start' },
  { value: 10, label: 'Remind 10 minutes before' },
  { value: 15, label: 'Remind 15 minutes before' },
  { value: 30, label: 'Remind 30 minutes before' },
  { value: 60, label: 'Remind 1 hour before' },
  { value: -1, label: 'Custom' },
];

export default function ReminderPicker({ value, closing = false, onCancel, onDone }: Props) {
  const [message, setMessage] = useState(value?.message ?? '');
  const [offset, setOffset] = useState(value?.offsetMinutes ?? 0);
  const [customMinutes, setCustomMinutes] = useState(value && !OPTIONS.some((option) => option.value === value.offsetMinutes) ? String(value.offsetMinutes) : '5');
  const customSelected = !OPTIONS.some((option) => option.value === offset);
  const selectedValue = customSelected ? -1 : offset;
  const selectedOption = OPTIONS.find((option) => option.value === selectedValue) ?? OPTIONS[0];
  const preview = message.trim() ? `${message.trim()} will start in ${previewTime(customSelected ? Number(customMinutes) || 0 : offset)}` : `A task will start in ${previewTime(customSelected ? Number(customMinutes) || 0 : offset)}`;

  return <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4" onClick={onCancel}>
    <section className={`w-full max-w-md overflow-hidden bg-white text-zinc-800 shadow-2xl ${closing ? 'animate-slide-down' : 'animate-slide-up'} dark:bg-zinc-900 dark:text-zinc-100`} onClick={(event) => event.stopPropagation()} aria-label="When should I remind you">
      <header className="flex items-center gap-4 bg-[#ff1744] px-5 py-5 text-white"><span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20"><Bell size={28} /></span><h2 className="text-[25px] font-semibold leading-tight">When should I remind<br />you?</h2></header>
      <div className="space-y-5 px-5 pb-5 pt-6">
        <label className="block text-[16px] text-[#d81b4e]">Message (e.g. Don't be lazy)<input value={message} onChange={(event) => setMessage(event.target.value)} className="mt-2 w-full border-b-2 border-[#d81b4e] bg-transparent px-1 py-2 text-[18px] text-zinc-800 outline-none dark:text-white" aria-label="Reminder message" /></label>
        <div className="flex items-center gap-4 text-[18px]"><Bell size={27} className="shrink-0 text-zinc-500" /><span className="shrink-0">Remind</span><select value={selectedValue} onChange={(event) => setOffset(Number(event.target.value))} className="min-w-0 flex-1 truncate bg-transparent py-2 text-[18px] text-zinc-800 outline-none dark:text-white">{OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>
        {selectedOption.value === -1 && <label className="flex items-center gap-3 text-[16px] text-zinc-600 dark:text-zinc-300">Minutes before<input type="number" min={1} max={1440} value={customMinutes} onChange={(event) => { setCustomMinutes(event.target.value); setOffset(-Math.max(1, Number(event.target.value) || 1)); }} className="w-24 rounded-md border-2 border-[#d81b4e] bg-transparent px-2 py-2 text-center text-zinc-800 outline-none dark:text-white" /></label>}
        <p className="border-t border-zinc-100 pt-4 text-sm leading-5 text-zinc-500 dark:border-zinc-800 dark:text-zinc-400">{preview}</p>
      </div>
      <footer className="flex items-center justify-end gap-7 px-5 pb-5 text-[14px] font-bold tracking-wide text-[#d81b4e]"><button type="button" onClick={onCancel} className="px-1 py-3">CANCEL</button><button type="button" onClick={() => onDone({ message: message.trim(), offsetMinutes: customSelected ? Math.max(1, Number(customMinutes) || 1) : offset })} className="px-1 py-3">OK</button></footer>
    </section>
  </div>;
}

function previewTime(minutes: number): string {
  if (minutes <= 0) return 'at the start time';
  if (minutes === 60) return '1 hour';
  if (minutes > 60 && minutes % 60 === 0) return `${minutes / 60} hours`;
  return `${minutes} minutes`;
}
