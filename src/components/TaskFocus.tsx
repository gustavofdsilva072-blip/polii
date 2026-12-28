import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, Check, MoreVertical, Play, Square } from 'lucide-react';
import type { Task } from '@/types';
import { formatDuration } from '@/lib/date';

type FocusMode = 'pomodoro' | 'countdown';

interface Props {
  task: Task;
  onBack: () => void;
  onComplete: (id: string, focusCount: number) => void;
}

export default function TaskFocus({ task, onBack, onComplete }: Props) {
  const [mode, setMode] = useState<FocusMode>('pomodoro');
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [seconds, setSeconds] = useState(25 * 60);
  const pomodoros = Math.max(1, Math.ceil(task.duration / 30));
  const [countdownSeconds, setCountdownSeconds] = useState(task.duration * 60);
  const phases = useMemo(() => {
    const values: number[] = [];
    for (let index = 0; index < pomodoros; index += 1) {
      values.push(25 * 60);
      if (index < pomodoros - 1) values.push((index + 1) % 4 === 0 ? 15 * 60 : 5 * 60);
    }
    return values;
  }, [pomodoros]);

  useEffect(() => {
    if (!running) return undefined;
    const interval = window.setInterval(() => {
      if (mode === 'countdown') {
        setCountdownSeconds((current) => {
          if (current <= 1) {
            setRunning(false);
            onComplete(task.id, 0);
            return 0;
          }
          return current - 1;
        });
        return;
      }
      setSeconds((current) => {
        if (current > 1) return current - 1;
        if (phase >= phases.length - 1) {
          setRunning(false);
          onComplete(task.id, pomodoros);
          return 0;
        }
        setPhase((currentPhase) => currentPhase + 1);
        return phases[phase + 1];
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [mode, onComplete, phase, phases, pomodoros, running, task.id]);

  const setFocusMode = (next: FocusMode) => {
    setMode(next);
    setRunning(false);
    setPhase(0);
    setSeconds(25 * 60);
    setCountdownSeconds(task.duration * 60);
  };

  const resetCurrent = () => {
    setRunning(false);
    if (mode === 'countdown') setCountdownSeconds(task.duration * 60);
    else setSeconds(phases[phase] ?? 25 * 60);
  };

  const completedFocus = mode === 'pomodoro' ? Math.floor(phase / 2) : 0;
  const isBreak = mode === 'pomodoro' && phase % 2 === 1;
  const displaySeconds = mode === 'countdown' ? countdownSeconds : seconds;
  const background = mode === 'countdown' ? '#4caf50' : '#2196f3';

  return <div className="min-h-dvh pb-8 text-white" style={{ backgroundColor: background }}>
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 px-4" style={{ backgroundColor: background }}><button onClick={onBack} className="-ml-2 p-2" aria-label="Voltar"><ArrowLeft size={28} /></button><h1 className="flex-1 truncate text-left text-[16px] font-medium">{task.title}</h1><button onClick={() => onComplete(task.id, completedFocus)} className="px-2 text-[13px] font-bold tracking-wide" aria-label="Marcar tarefa como concluída">MARK DONE</button><button className="-mr-2 p-2" aria-label="Mais opções"><MoreVertical size={24} /></button></header>

    {running ? <RunningTimer title={task.title} mode={mode} seconds={displaySeconds} phase={phase} phases={phases} isBreak={isBreak} background={background} onStop={() => setRunning(false)} /> : <>
      <section className="px-6 pb-10 pt-10 text-center"><h2 className="mx-auto max-w-lg text-[29px] font-medium leading-9">{task.title}</h2><p className="mt-5 text-[20px] font-medium">{mode === 'pomodoro' ? `For ${pomodoros} Pomodoros` : `Countdown for ${formatDuration(task.duration)}`}</p><div className="mt-7 flex justify-center gap-5 text-[17px] font-medium"><button onClick={() => setFocusMode('pomodoro')} className={`border-2 px-3 py-2 ${mode === 'pomodoro' ? 'border-white' : 'border-transparent text-white/65'}`}>POMODORO</button><button onClick={() => setFocusMode('countdown')} className={`border-2 px-3 py-2 ${mode === 'countdown' ? 'border-white' : 'border-transparent text-white/65'}`}>COUNTDOWN</button></div><button onClick={() => setRunning(true)} className="mx-auto mt-8 flex h-20 w-20 items-center justify-center rounded-full bg-[#ff1744] shadow-xl transition-transform active:scale-90" aria-label="Iniciar timer"><Play size={34} fill="currentColor" className="ml-1" /></button></section>
      <section className="min-h-[430px] bg-white px-7 pb-10 pt-7 text-zinc-800 dark:bg-zinc-900 dark:text-white">{mode === 'pomodoro' && <PhaseDots phases={phases} phase={phase} />}<h3 className="text-[18px] text-[#168bea]">SUB QUESTS</h3><div className="mt-8 flex items-center gap-4 text-zinc-500 dark:text-zinc-300"><span className="flex h-10 w-10 items-center justify-center rounded-full border-4 border-[#ff1744] font-bold text-[#ff1744]">i</span><p className="text-[18px]">Dividing your Quest into Sub Quests will help you to complete it faster</p></div><button className="mt-8 text-[18px] text-zinc-600 dark:text-zinc-300">+ Add Sub Quest</button><h3 className="mt-7 text-[18px] text-[#168bea]">NOTE</h3><p className="mt-5 text-[18px] text-zinc-500">Tap to add a note</p><div className="mt-10 flex flex-wrap items-center gap-3"><button onClick={resetCurrent} className="border border-zinc-400 px-4 py-2 text-sm text-zinc-600 dark:text-zinc-300">RESTART {isBreak ? 'BREAK' : 'TIMER'}</button><span className="text-sm text-zinc-500">{mode === 'pomodoro' ? (isBreak ? 'Pausa' : `${completedFocus}/${pomodoros} focos`) : `${Math.floor(displaySeconds / 60)} min restantes`}</span></div></section>
    </>}
  </div>;
}

function RunningTimer({ title, mode, seconds, phase, phases, isBreak, background, onStop }: { title: string; mode: FocusMode; seconds: number; phase: number; phases: number[]; isBreak: boolean; background: string; onStop: () => void }) {
  return <section className="timer-stage flex min-h-[calc(100dvh-56px)] flex-col items-center px-6 pb-10 pt-10 text-center" style={{ backgroundColor: background }}><h2 className="max-w-md truncate text-[24px] font-medium">{title}</h2><p className="mt-2 text-[15px] text-white/80">{mode === 'pomodoro' ? (isBreak ? 'Break' : 'Focus time') : 'Countdown'}</p><div className="timer-ring mt-10 flex h-[286px] w-[286px] items-center justify-center rounded-full" style={{ borderColor: 'rgba(20, 112, 57, .45)' }}><div className="flex flex-col items-center"><span className="text-[62px] font-light tracking-tight">{formatTimer(seconds)}</span><button onClick={onStop} className="mt-5 flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/75 text-white transition-transform active:scale-90" aria-label="Parar timer"><Square size={28} fill="currentColor" /></button></div></div>{mode === 'pomodoro' && <PhaseDots phases={phases} phase={phase} light />}<ArrowDown size={33} className="mt-auto text-white/80" /></section>;
}

function PhaseDots({ phases, phase, light = false }: { phases: number[]; phase: number; light?: boolean }) {
  return <div className="mb-7 flex items-center justify-center gap-2">{phases.map((_, index) => <span key={index} className={`rounded-full ${index % 2 === 0 ? 'h-4 w-4' : 'mt-1 h-2 w-2'} ${index < phase ? (light ? 'bg-white/60' : 'bg-[#ff1744]') : index === phase ? (light ? 'h-5 w-5 bg-white' : 'bg-[#2196f3]') : light ? 'bg-white/35' : 'bg-zinc-300 dark:bg-zinc-600'}`} />)}</div>;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
