import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Bell, CalendarDays, Check, Clock3, Flower2, Palette, Repeat2, SlidersHorizontal, Swords, Tag, Timer, X } from 'lucide-react';
import { DIFFICULTIES, TASK_TAGS, type Difficulty, type Task, type TaskReminder, type TaskRepeat, type TaskTag } from '@/types';
import { DEFAULT_TASK_ICON, TASK_ICON_OPTIONS } from '@/lib/taskIcons';
import { addDays } from '@/lib/date';
import CalendarPicker from '@/components/CalendarPicker';
import TimePicker from '@/components/TimePicker';
import RepeatPicker from '@/components/RepeatPicker';
import ReminderPicker from '@/components/ReminderPicker';

interface Props {
  open: boolean;
  editing: Task | null;
  defaultDate: string;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id' | 'completed'> & { id?: string }) => void;
}

const DURATIONS = [15, 30, 45, 60, 90, 120, 180, 240];
const DEFAULT_TASK_COLOR = '#4caf50';
const TASK_COLORS = ['#4caf50', '#607d8b', '#2196f3', '#f44336', '#3f51b5', '#ff9800', '#e91e63', '#009688', '#ff5722', '#795548', '#cddc39'];

export default function TaskForm({ open, editing, defaultDate, onClose, onSave }: Props) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState('');
  const [startTimeUnknown, setStartTimeUnknown] = useState(false);
  const [duration, setDuration] = useState(60);
  const [difficulty, setDifficulty] = useState<Difficulty>('facil');
  const [dailyChallenge, setDailyChallenge] = useState(false);
  const [tags, setTags] = useState<TaskTag[]>(['work']);
  const [color, setColor] = useState(DEFAULT_TASK_COLOR);
  const [icon, setIcon] = useState(DEFAULT_TASK_ICON);
  const [iconDraft, setIconDraft] = useState(DEFAULT_TASK_ICON);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [dateClosing, setDateClosing] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);
  const [timeClosing, setTimeClosing] = useState(false);
  const [colorClosing, setColorClosing] = useState(false);
  const [iconOpen, setIconOpen] = useState(false);
  const [iconClosing, setIconClosing] = useState(false);
  const [repeatOpen, setRepeatOpen] = useState(false);
  const [repeatClosing, setRepeatClosing] = useState(false);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [reminderClosing, setReminderClosing] = useState(false);
  const [repeat, setRepeat] = useState<TaskRepeat | undefined>();
  const [reminder, setReminder] = useState<TaskReminder | undefined>();
  const [formClosing, setFormClosing] = useState(false);
  const [tagDraft, setTagDraft] = useState<TaskTag[]>([]);
  const [colorDraft, setColorDraft] = useState(DEFAULT_TASK_COLOR);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setTitle(editing.title);
      setDate(editing.date ?? '');
      setStartTime(editing.startTime);
      setStartTimeUnknown(!editing.startTime);
      setDuration(editing.duration);
      setDifficulty(editing.difficulty);
      setDailyChallenge(editing.dailyChallenge ?? false);
      setTags(editing.tags ?? []);
      setColor(editing.color ?? DEFAULT_TASK_COLOR);
      setIcon(editing.icon ?? DEFAULT_TASK_ICON);
      setRepeat(editing.repeat);
      setReminder(editing.reminder);
    } else {
      setTitle('');
      setDate(defaultDate);
      setStartTime('');
      setStartTimeUnknown(false);
      setDuration(60);
      setDifficulty('facil');
      setDailyChallenge(false);
      setTags(['work']);
      setColor(DEFAULT_TASK_COLOR);
      setIcon(DEFAULT_TASK_ICON);
      setRepeat(undefined);
      setReminder(undefined);
    }
    setTagsOpen(false);
    setColorOpen(false);
    setDateOpen(false);
    setDateClosing(false);
    setTimeOpen(false);
    setTimeClosing(false);
    setColorClosing(false);
    setIconOpen(false);
    setIconClosing(false);
    setRepeatOpen(false);
    setRepeatClosing(false);
    setReminderOpen(false);
    setReminderClosing(false);
    setFormClosing(false);
  }, [open, editing, defaultDate]);

  const closeForm = useCallback(() => {
    if (formClosing) return;
    setFormClosing(true);
    window.setTimeout(() => {
      setFormClosing(false);
      onClose();
    }, 220);
  }, [formClosing, onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeForm();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, closeForm]);

  if (!open) return null;
  const canSave = title.trim().length > 0;
  const selectedTagLabels = TASK_TAGS.filter((tag) => tags.includes(tag.id)).map((tag) => tag.label);
  const Icon = getTaskIcon(icon);

  const submit = () => {
    if (!canSave) return;
    onSave({ id: editing?.id, title: title.trim(), date, startTime, duration, difficulty, dailyChallenge, tags, color, icon, repeat, reminder });
  };

  const closePickers = () => {
    setTagsOpen(false);
    setColorOpen(false);
    setDateOpen(false);
    setTimeOpen(false);
    setIconOpen(false);
    setRepeatOpen(false);
    setReminderOpen(false);
  };

  const openTagPicker = () => {
    setTagDraft(tags);
    closePickers();
    setTagsOpen(true);
  };

  const openColorPicker = () => {
    setColorDraft(color);
    setColorClosing(false);
    closePickers();
    setColorOpen(true);
  };

  const openDatePicker = () => {
    setDateClosing(false);
    closePickers();
    setDateOpen(true);
  };

  const openTimePicker = () => {
    setTimeClosing(false);
    closePickers();
    setTimeOpen(true);
  };

  const openIconPicker = () => {
    setIconDraft(icon);
    setIconClosing(false);
    closePickers();
    setIconOpen(true);
  };

  const openRepeatPicker = () => {
    setRepeatClosing(false);
    closePickers();
    setRepeatOpen(true);
  };

  const openReminderPicker = () => {
    setReminderClosing(false);
    closePickers();
    setReminderOpen(true);
  };

  const closeDatePicker = (nextDate?: string) => {
    if (dateClosing) return;
    if (nextDate !== undefined) setDate(nextDate);
    setDateClosing(true);
    window.setTimeout(() => {
      setDateClosing(false);
      setDateOpen(false);
    }, 220);
  };

  const closeTimePicker = (nextTime?: string, unknown = false) => {
    if (timeClosing) return;
    if (nextTime !== undefined) {
      setStartTime(nextTime);
      setStartTimeUnknown(unknown);
    }
    setTimeClosing(true);
    window.setTimeout(() => {
      setTimeClosing(false);
      setTimeOpen(false);
    }, 220);
  };

  const closeColorPicker = (nextColor?: string) => {
    if (colorClosing) return;
    if (nextColor !== undefined) setColor(nextColor);
    setColorClosing(true);
    window.setTimeout(() => {
      setColorClosing(false);
      setColorOpen(false);
    }, 220);
  };

  const closeIconPicker = (nextIcon?: string) => {
    if (iconClosing) return;
    if (nextIcon !== undefined) setIcon(nextIcon);
    setIconClosing(true);
    window.setTimeout(() => {
      setIconClosing(false);
      setIconOpen(false);
    }, 220);
  };

  const closeRepeatPicker = (nextRepeat?: TaskRepeat) => {
    if (repeatClosing) return;
    if (nextRepeat !== undefined) setRepeat(nextRepeat);
    setRepeatClosing(true);
    window.setTimeout(() => {
      setRepeatClosing(false);
      setRepeatOpen(false);
    }, 220);
  };

  const closeReminderPicker = (nextReminder?: TaskReminder) => {
    if (reminderClosing) return;
    if (nextReminder !== undefined) setReminder(nextReminder);
    setReminderClosing(true);
    window.setTimeout(() => {
      setReminderClosing(false);
      setReminderOpen(false);
    }, 220);
  };

  const cycleDuration = () => {
    const currentIndex = DURATIONS.indexOf(duration);
    setDuration(DURATIONS[(currentIndex + 1) % DURATIONS.length]);
  };

  const cycleDifficulty = () => {
    const currentIndex = DIFFICULTIES.findIndex((item) => item.id === difficulty);
    setDifficulty(DIFFICULTIES[(currentIndex + 1) % DIFFICULTIES.length].id);
  };

  const foreground = color === '#ff9800' || color === '#cddc39' ? '#1f2937' : '#fff';

  return <>
    {editing ? <div className={`fixed inset-0 z-50 overflow-y-auto ${formClosing ? 'animate-slide-down' : ''}`} style={{ backgroundColor: color, color: foreground }}>
      <header className="sticky top-0 z-10 flex h-16 items-center gap-3 px-4" style={{ backgroundColor: color, color: foreground }}>
        <button type="button" onClick={closeForm} className="-ml-2 p-2" aria-label="Voltar"><ArrowLeft size={28} /></button>
        <h1 className="flex-1 text-[21px] font-semibold">Editar tarefa</h1>
        <button type="button" onClick={submit} disabled={!canSave} className="px-1 text-sm font-semibold disabled:opacity-50">SALVAR</button>
      </header>
      <main className="mx-auto max-w-md px-5 pb-12">
        <section className="pb-7 pt-5">
          <button type="button" onClick={openIconPicker} className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-2" style={{ borderColor: `${foreground}cc` }} aria-label="Escolher ícone da tarefa"><Icon size={58} /></button>
          <label className="mt-7 block text-sm opacity-75">Nome</label>
          <input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} className="w-full border-b-2 bg-transparent py-2 text-[25px] font-medium outline-none" style={{ borderColor: `${foreground}aa`, color: foreground }} aria-label="Nome da tarefa" />
        </section>
        <section className="border-t py-5" style={{ borderColor: `${foreground}35` }}>
          <div className="flex items-center gap-3 text-lg font-medium"><Tag size={25} /><span>Tags</span></div>
          <div className="mt-4 flex flex-wrap gap-2">{tags.map((tag) => { const tagInfo = TASK_TAGS.find((item) => item.id === tag); const TagIcon = tagInfo?.icon; return <button type="button" key={tag} onClick={() => setTags((current) => current.filter((item) => item !== tag))} className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm text-zinc-700 shadow-sm"><span className="flex h-5 w-5 items-center justify-center rounded-full" style={{ color: tagInfo?.color }}>{TagIcon && <TagIcon size={15} />}</span>{tagInfo?.label}<X size={16} /></button>; })}</div>
          <button type="button" onClick={openTagPicker} className="mt-5 px-2 text-sm font-semibold">ADICIONAR TAG</button>
        </section>
        <section className="border-t py-2" style={{ borderColor: `${foreground}35` }}>
          <EditRow icon={<CalendarDays size={25} />} label={formatDateLabel(date, defaultDate)} onClick={openDatePicker} />
          <EditRow icon={<Clock3 className={startTimeUnknown ? 'opacity-40' : ''} size={25} />} label={startTimeLabel(startTime, startTimeUnknown)} onClick={openTimePicker} />
          <EditRow icon={<Timer size={25} />} label={`Por ${formatDuration(duration)}`} onClick={cycleDuration} />
          <EditRow icon={<Bell size={25} />} label={reminder ? reminderLabel(reminder) : 'Lembrar no início'} onClick={openReminderPicker} />
          <EditRow icon={<Palette size={25} />} label="Cor" onClick={openColorPicker} trailing={<span className="h-7 w-7 rounded-full border-2 border-white/70" style={{ backgroundColor: color }} />} />
          <EditRow icon={<Flower2 size={25} />} label="Ícone" onClick={openIconPicker} />
        </section>
        <section className="mt-8 border-t py-5" style={{ borderColor: `${foreground}35` }}>
          <div className="flex items-center gap-3 text-lg font-medium"><SlidersHorizontal size={25} /><span>Subtarefas</span></div>
          <button type="button" className="mt-4 pl-10 text-base font-medium">+ Adicionar subtarefa</button>
        </section>
        <section className="border-t py-5" style={{ borderColor: `${foreground}35` }}>
          <button type="button" onClick={() => setDailyChallenge((current) => !current)} className={`flex items-center gap-3 text-lg font-medium ${dailyChallenge ? '' : 'opacity-75'}`} aria-pressed={dailyChallenge}><Swords size={25} /><span>Adicionar ao desafio</span></button>
          <div className="mt-5 flex items-center gap-3 text-lg font-medium"><Tag size={25} /><span>Toque para adicionar uma nota</span></div>
        </section>
      </main>
    </div> : <div className="fixed inset-0 z-50 bg-black/30" onClick={closeForm}>
      <section className={`fixed inset-x-0 bottom-[60px] z-[60] h-[20.6dvh] bg-[#FAFAFA] text-zinc-800 ${formClosing ? 'animate-slide-down' : 'animate-slide-up'} dark:bg-zinc-900 dark:text-zinc-100`} onClick={(event) => event.stopPropagation()} aria-label="Criar tarefa">
        <div className="grid h-full grid-rows-[1fr_1fr_1.35fr] gap-1 px-3 py-2">
          <div className="flex min-h-0 items-center gap-2"><input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') submit(); }} placeholder="e.g. Go for a run" aria-label="Nome da tarefa" className="min-w-0 flex-1 bg-transparent text-[20px] leading-none outline-none placeholder:text-zinc-400 caret-[#2196f3] dark:placeholder:text-zinc-500 sm:text-[22px]" /><button type="button" onClick={submit} disabled={!canSave} className="flex h-10 w-10 shrink-0 items-center justify-center text-zinc-400 transition-colors hover:text-[#2196f3] active:scale-95 disabled:opacity-40" aria-label="Salvar tarefa"><ArrowRight size={34} strokeWidth={2.2} /></button></div>
          <div className="flex min-h-0 items-center gap-1 text-zinc-500 dark:text-zinc-400"><button type="button" onClick={() => setDailyChallenge((current) => !current)} className={`flex min-w-0 flex-1 items-center gap-1.5 text-left transition-colors ${dailyChallenge ? 'text-[#ff1744]' : 'text-zinc-500 dark:text-zinc-400'}`} aria-pressed={dailyChallenge}><Swords size={21} className="shrink-0" /><span className="truncate text-[12px] font-medium sm:text-[14px]">Challenge</span></button><button type="button" onClick={openTagPicker} className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-zinc-500 dark:text-zinc-400"><Tag size={21} className="shrink-0" /><span className="truncate text-[12px] font-medium sm:text-[14px]">{selectedTagLabels.length ? selectedTagLabels.join(', ') : 'Tags'}</span></button><button type="button" onClick={cycleDifficulty} className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-zinc-500 dark:text-zinc-400" aria-label="Alterar dificuldade"><SlidersHorizontal size={20} className="shrink-0" /><span className="truncate text-[12px] font-medium sm:text-[14px]">{difficultyLabel(difficulty)}</span></button><button type="button" onClick={openIconPicker} className="flex h-10 w-10 shrink-0 items-center justify-center text-zinc-500 transition-colors hover:text-[#ff1744] dark:text-zinc-400" aria-label="Escolher ícone da tarefa"><Flower2 size={26} /></button><button type="button" onClick={openColorPicker} className="flex h-10 w-10 shrink-0 items-center justify-center text-zinc-500 dark:text-zinc-400" aria-label="Escolher cor"><span className="relative flex h-9 w-9 items-center justify-center rounded-full" style={{ backgroundColor: color }}><Palette size={15} className="text-white/90" /></span></button></div>
          <div className="grid min-h-0 grid-cols-5 items-stretch gap-1 text-center"><button type="button" onClick={openDatePicker} className="flex min-w-0 flex-col items-center justify-center gap-0.5 text-zinc-900 transition-colors active:text-[#2196f3] dark:text-zinc-100" aria-label="Escolher data da tarefa"><CalendarDays size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">{formatDateLabel(date, defaultDate)}</span></button><button type="button" onClick={openTimePicker} className={`flex min-w-0 flex-col items-center justify-center gap-0.5 text-zinc-900 dark:text-zinc-100 ${startTimeUnknown ? 'opacity-50' : ''}`} aria-label="Escolher horário de início"><Clock3 size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">{startTimeLabel(startTime, startTimeUnknown)}</span></button><button type="button" onClick={cycleDuration} className="flex min-w-0 flex-col items-center justify-center gap-0.5 text-zinc-900 transition-colors active:text-[#2196f3] dark:text-zinc-100" aria-label="Alterar duração"><Timer size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">{formatDuration(duration)}</span></button><button type="button" onClick={openRepeatPicker} className="flex min-w-0 flex-col items-center justify-center gap-0.5 text-zinc-900 transition-colors active:text-[#2196f3] dark:text-zinc-100" aria-label="Escolher repetição"><Repeat2 size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">{repeat ? repeatLabel(repeat) : 'No repeat'}</span></button><button type="button" onClick={openReminderPicker} className="flex min-w-0 flex-col items-center justify-center gap-0.5 text-zinc-900 transition-colors active:text-[#2196f3] dark:text-zinc-100" aria-label="Escolher lembrete"><Bell size={25} className="text-[#2196f3]" /><span className="w-full truncate text-[11px] font-medium leading-tight sm:text-[13px]">{reminder ? reminderLabel(reminder) : 'At start'}</span></button></div>
        </div>
      </section>
    </div>}

    {dateOpen && <CalendarPicker value={date} fallbackDate={defaultDate} closing={dateClosing} onCancel={() => closeDatePicker()} onClear={() => closeDatePicker('')} onDone={(nextDate) => closeDatePicker(nextDate)} />}
    {timeOpen && <TimePicker value={startTime} closing={timeClosing} onCancel={() => closeTimePicker()} onDontKnow={() => closeTimePicker('', true)} onDone={(nextTime) => closeTimePicker(nextTime)} />}
    {repeatOpen && <RepeatPicker value={repeat} fallbackDate={date || defaultDate} closing={repeatClosing} onCancel={() => closeRepeatPicker()} onDone={(nextRepeat) => closeRepeatPicker(nextRepeat)} />}
    {reminderOpen && <ReminderPicker value={reminder} closing={reminderClosing} onCancel={() => closeReminderPicker()} onDone={(nextReminder) => closeReminderPicker(nextReminder)} />}
    {tagsOpen && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4" onClick={() => setTagsOpen(false)}><section className="w-full max-w-md overflow-hidden bg-white text-zinc-800 shadow-2xl dark:bg-zinc-900 dark:text-zinc-100 animate-slide-up" onClick={(event) => event.stopPropagation()} aria-label="Escolher tags"><header className="flex items-center gap-4 bg-[#ff1744] px-5 py-5 text-white"><span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20"><Tag size={28} /></span><h2 className="text-[25px] font-semibold">Escolha suas tags</h2></header><div className="px-5 py-2">{TASK_TAGS.map((tag) => { const TagIcon = tag.icon; const checked = tagDraft.includes(tag.id); return <label key={tag.id} className="flex cursor-pointer items-center gap-4 border-b border-zinc-100 py-4 last:border-0 dark:border-zinc-800"><span className="flex h-10 w-10 shrink-0 items-center justify-center" style={{ color: tag.color }}><TagIcon size={30} strokeWidth={2.4} /></span><span className="flex-1 text-[18px]">{tag.label}</span><input type="checkbox" checked={checked} onChange={() => setTagDraft((current) => current.includes(tag.id) ? current.filter((item) => item !== tag.id) : [...current, tag.id])} className="h-6 w-6 accent-[#ff1744]" /></label>; })}</div><footer className="flex items-center justify-end gap-6 px-5 pb-4 pt-2 text-[14px] font-bold tracking-wide"><button type="button" onClick={() => setTagsOpen(false)} className="px-1 py-3 text-zinc-500">CANCELAR</button><button type="button" onClick={() => { setTags(tagDraft); setTagsOpen(false); }} className="px-1 py-3 text-[#ff1744]">OK</button></footer></section></div>}
    {colorOpen && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/55 p-4" onClick={() => closeColorPicker()}><section className={`flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden bg-white shadow-2xl ${colorClosing ? 'animate-slide-down' : 'animate-slide-up'} dark:bg-zinc-900`} onClick={(event) => event.stopPropagation()}><header className="flex items-center gap-4 bg-[#ff1744] px-5 py-4 text-white"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20"><Palette size={27} /></span><h3 className="text-xl font-semibold">Escolher cor</h3></header><div className="grid grid-cols-6 gap-3 overflow-y-auto p-5">{TASK_COLORS.map((item) => <button key={item} type="button" onClick={() => setColorDraft(item)} className="relative flex aspect-square items-center justify-center rounded-full transition-transform active:scale-90" style={{ backgroundColor: item }} aria-label={`Escolher cor ${item}`}>{colorDraft === item && <Check size={23} className="text-white" strokeWidth={3} />}</button>)}</div><footer className="flex items-center justify-end gap-5 border-t border-zinc-100 px-5 py-3 text-xs dark:border-zinc-800"><button type="button" onClick={() => closeColorPicker()} className="font-medium text-zinc-500 dark:text-zinc-400">CANCELAR</button><button type="button" onClick={() => closeColorPicker(colorDraft)} className="font-medium text-[#ff1744]">OK</button></footer></section></div>}
    {iconOpen && <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4" onClick={() => closeIconPicker()}><section className={`flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden bg-white shadow-2xl ${iconClosing ? 'animate-slide-down' : 'animate-slide-up'} dark:bg-zinc-900`} onClick={(event) => event.stopPropagation()}><header className="flex items-center gap-4 bg-[#ff1744] px-5 py-4 text-white"><span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20"><Flower2 size={27} /></span><h3 className="text-xl font-semibold">Escolher ícone</h3></header><div className="grid flex-1 grid-cols-5 gap-3 overflow-y-auto p-5">{TASK_ICON_OPTIONS.map((option) => { const OptionIcon = option.icon; return <button key={option.id} type="button" onClick={() => setIconDraft(option.id)} className={`relative flex h-12 items-center justify-center transition-transform active:scale-90 ${iconDraft === option.id ? 'rounded-lg bg-rose-50 ring-2 ring-[#ff1744] dark:bg-rose-950/40' : ''}`} aria-label={option.label} aria-pressed={iconDraft === option.id}><OptionIcon size={30} style={{ color: option.color }} /></button>; })}</div><footer className="flex items-center justify-end gap-5 border-t border-zinc-100 px-5 py-3 text-xs dark:border-zinc-800"><button type="button" onClick={() => closeIconPicker()} className="font-medium text-zinc-500 dark:text-zinc-400">CANCELAR</button><button type="button" onClick={() => closeIconPicker(iconDraft)} className="font-medium text-[#ff1744]">OK</button></footer></section></div>}
  </>;
}

function EditRow({ icon, label, onClick, trailing }: { icon: React.ReactNode; label: string; onClick?: () => void; trailing?: React.ReactNode }) {
  return <button type="button" onClick={onClick} className="flex w-full items-center gap-4 border-b py-5 text-left text-lg font-medium" style={{ borderColor: 'currentColor', opacity: 0.95 }}><span>{icon}</span><span className="flex-1">{label}</span>{trailing}</button>;
}

function getTaskIcon(name?: string) {
  return TASK_ICON_OPTIONS.find((option) => option.id === name)?.icon ?? TASK_ICON_OPTIONS[0].icon;
}

function difficultyLabel(current: Difficulty): string {
  return DIFFICULTIES.find((item) => item.id === current)?.label ?? 'Fácil';
}

function repeatLabel(repeat: TaskRepeat): string {
  if (repeat.unit === 'day') return `Every ${repeat.interval} day${repeat.interval === 1 ? '' : 's'}`;
  if (repeat.unit === 'month') return `Every ${repeat.interval} month${repeat.interval === 1 ? '' : 's'}`;
  if (repeat.unit === 'year') return `Every ${repeat.interval} year${repeat.interval === 1 ? '' : 's'}`;
  if (repeat.unit === 'date') return 'Date I want';
  return repeat.interval === 1 ? 'Every week' : `Every ${repeat.interval} weeks`;
}

function reminderLabel(reminder: TaskReminder): string {
  if (reminder.offsetMinutes === 0) return 'Remind at start';
  if (reminder.offsetMinutes === 60) return 'Remind 1h before';
  return `Remind ${reminder.offsetMinutes}m before`;
}

function formatDuration(duration: number): string {
  if (duration < 60) return `${duration} min`;
  return `${duration / 60}h`;
}

function formatDateLabel(date: string, today: string): string {
  if (!date) return 'Bucket list';
  if (date === today) return 'Hoje';
  if (date === addDays(today, 1)) return 'tomorrow';
  const [, month, day] = date.split('-');
  return `${day}/${month}`;
}

function startTimeLabel(time: string, unknown: boolean): string {
  if (time) return formatTimeLabel(time);
  return unknown ? 'not set' : 'start at';
}

function formatTimeLabel(time: string): string {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'p.m.' : 'a.m.';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${period}`;
}
