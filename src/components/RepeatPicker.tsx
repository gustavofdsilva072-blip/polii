import { useState } from 'react';
import { CalendarDays, Repeat2 } from 'lucide-react';
import type { RepeatUnit, TaskRepeat } from '@/types';
import { todayISO } from '@/lib/date';
import CalendarPicker from '@/components/CalendarPicker';

interface Props {
  value?: TaskRepeat;
  fallbackDate: string;
  closing?: boolean;
  onCancel: () => void;
  onDone: (repeat: TaskRepeat) => void;
}

const EVERY_OPTIONS: { value: RepeatUnit; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
  { value: 'date', label: 'Date I want' },
];

const REPEAT_EVERY_OPTIONS = [
  { value: 'week', label: 'Week' },
  { value: 'other-week', label: 'Other week' },
  ...Array.from({ length: 11 }, (_, index) => ({ value: `${index + 2}-weeks`, label: `${index + 2} weeks` })),
];

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export default function RepeatPicker({ value, fallbackDate, closing = false, onCancel, onDone }: Props) {
  const defaultStart = value?.startDate || fallbackDate || todayISO();
  const [unit, setUnit] = useState<RepeatUnit>(value?.unit ?? 'week');
  const [interval, setInterval] = useState(value?.interval ?? 1);
  const [days, setDays] = useState<number[]>(value?.days ?? [parseDate(defaultStart).getDay()]);
  const [repeatEvery, setRepeatEvery] = useState(value?.repeatEvery ?? 'week');
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(value?.endDate ?? '');
  const [calendar, setCalendar] = useState<'start' | 'end' | null>(null);

  const toggleDay = (day: number) => setDays((current) => current.includes(day) ? current.filter((item) => item !== day) : [...current, day].sort((a, b) => a - b));
  const finishCalendar = (nextDate?: string) => {
    if (calendar === 'start' && nextDate !== undefined) setStartDate(nextDate);
    if (calendar === 'end' && nextDate !== undefined) setEndDate(nextDate);
    setCalendar(null);
  };

  return <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4" onClick={onCancel}>
    <section className={`flex max-h-[92dvh] w-full max-w-md flex-col overflow-y-auto bg-white text-zinc-800 shadow-2xl ${closing ? 'animate-slide-down' : 'animate-slide-up'} dark:bg-zinc-900 dark:text-zinc-100`} onClick={(event) => event.stopPropagation()} aria-label="How to repeat">
      <header className="flex shrink-0 items-center gap-4 bg-[#ff1744] px-5 py-5 text-white">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20"><Repeat2 size={29} /></span>
        <h2 className="text-[26px] font-semibold">How to repeat?</h2>
      </header>

      <div className="space-y-6 px-5 pb-4 pt-6">
        <div className="flex items-center gap-3 text-[19px] font-semibold text-zinc-500 dark:text-zinc-300">
          <span>Every</span>
          <select value={unit} onChange={(event) => setUnit(event.target.value as RepeatUnit)} className="min-w-0 flex-1 rounded-md border-2 border-[#d81b4e] bg-white px-3 py-2 text-[19px] font-normal text-zinc-800 outline-none dark:bg-zinc-800 dark:text-white">{EVERY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
          <span className="text-zinc-600 dark:text-zinc-300">×</span>
          <input type="number" min={1} max={6} value={interval} onChange={(event) => setInterval(Math.min(6, Math.max(1, Number(event.target.value) || 1)))} className="w-[74px] rounded-md border-2 border-[#d81b4e] bg-white px-2 py-2 text-center text-[19px] font-normal text-zinc-800 outline-none dark:bg-zinc-800 dark:text-white" aria-label="Repeat count" />
          <span>time{interval === 1 ? '' : 's'}</span>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {WEEKDAYS.map((day, index) => <button key={`${day}-${index}`} type="button" onClick={() => toggleDay(index)} className={`flex aspect-square items-center justify-center rounded-full border-2 text-[19px] font-medium transition-colors ${days.includes(index) ? 'border-[#d81b4e] bg-[#ff1744] text-white' : 'border-[#d81b4e] text-[#d81b4e]'}`} aria-pressed={days.includes(index)}>{day}</button>)}
        </div>

        <p className="flex items-center gap-4 px-2 text-[16px] leading-6 text-zinc-700 dark:text-zinc-300"><span className="text-3xl">◉</span><span>I'll schedule it at the selected days of the week</span></p>

        <div className="flex items-center gap-4 text-[19px] font-semibold text-zinc-500 dark:text-zinc-300">
          <span className="shrink-0">Repeat every</span>
          <select value={repeatEvery} onChange={(event) => setRepeatEvery(event.target.value)} className="min-w-0 flex-1 rounded-md border-2 border-[#d81b4e] bg-white px-3 py-2 text-[19px] font-normal text-zinc-800 outline-none dark:bg-zinc-800 dark:text-white">{REPEAT_EVERY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
        </div>

        <DateRow label="Start" value={formatButtonDate(startDate, fallbackDate)} onClick={() => setCalendar('start')} />
        <DateRow label="Until" value={endDate ? formatButtonDate(endDate, '') : 'END OF TIME'} onClick={() => setCalendar('end')} />
      </div>

      <footer className="flex shrink-0 justify-end gap-7 px-5 pb-5 pt-2 text-[14px] font-bold tracking-wide text-[#d81b4e]"><button type="button" onClick={onCancel} className="px-1 py-3">CANCEL</button><button type="button" onClick={() => onDone({ unit, interval, days, repeatEvery, startDate, endDate: endDate || undefined })} className="px-1 py-3">OK</button></footer>
    </section>
    {calendar && <CalendarPicker value={calendar === 'start' ? startDate : endDate} fallbackDate={calendar === 'start' ? defaultStart : startDate} clearLabel={calendar === 'end' ? 'END OF TIME' : 'CLEAR'} doneLabel="OK" onCancel={() => setCalendar(null)} onClear={() => finishCalendar('')} onDone={finishCalendar} />}
  </div>;
}

function DateRow({ label, value, onClick }: { label: string; value: string; onClick: () => void }) {
  return <div className="flex items-center gap-5 text-[19px] font-semibold text-zinc-500 dark:text-zinc-300"><span className="w-[105px] shrink-0">{label}</span><button type="button" onClick={onClick} className="flex items-center gap-2 rounded-md bg-[#ff1744] px-4 py-3 text-left text-[17px] font-bold text-white shadow-sm"><CalendarDays size={20} />{value}</button></div>;
}

function parseDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return Number.isFinite(year) && Number.isFinite(month) && Number.isFinite(day) ? new Date(year, month - 1, day) : new Date();
}

function formatButtonDate(iso: string, fallback: string): string {
  if (!iso) return fallback || 'TODAY';
  const date = parseDate(iso);
  if (iso === todayISO()) return 'TODAY';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date).toUpperCase();
}
