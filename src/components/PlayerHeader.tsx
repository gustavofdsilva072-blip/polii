import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { Swords, MoreVertical, Heart, Coins, Diamond, Shield, Brain, Leaf, Flame, BookOpen, Users, CircleUserRound, Menu } from 'lucide-react';
import type { Habit, PlayerProfile, Task, AttributeId } from '@/types';
import { ATTRIBUTE_LIST, attributeXpToNext } from '@/types';
import { todayISO } from '@/lib/date';

interface Props {
  profile: PlayerProfile;
  tasks: Task[];
  habits: Habit[];
  challengeIds: string[];
  onChallenge: () => void;
  onPet: () => void;
  onProfile: () => void;
  onMenu: () => void;
  onAttribute: (id: AttributeId) => void;
}

const ATTRIBUTE_ICONS: Record<AttributeId, typeof Shield> = { strength: Shield, intelligence: Brain, wellBeing: Leaf, willpower: Flame, expertise: BookOpen, charisma: Users };

const u = (ref: number): string => `${+(ref / 10.8).toFixed(3)}cqw`;
const iconSize = (ref: number): CSSProperties => ({ width: u(ref), height: u(ref) });

export default function PlayerHeader({ profile, tasks, habits, challengeIds, onChallenge, onPet, onProfile, onMenu, onAttribute }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const completedTasks = tasks.filter((task) => task.completed).length;
  const completedHabits = habits.filter((habit) => (habit.completions?.[todayISO()] ?? (habit.doneDates.includes(todayISO()) ? 1 : 0)) > 0).length;
  const totalFocus = tasks.reduce((sum, task) => sum + task.duration, 0);
  const completedFocus = tasks.reduce((sum, task) => sum + Math.min(task.duration, (task.focusCompleted ?? 0) * 25), 0);
  const challengeActive = challengeIds.length === 3;

  useEffect(() => {
    const frame = requestAnimationFrame(() => setRevealed(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return <div className="[container-type:inline-size]">
    <div className="sticky top-0 z-40 bg-[#2196f3] text-white material-shadow dark:bg-[#1565c0]">
      <div className="relative flex h-16 items-center justify-between px-4">
        <button onClick={onMenu} className="p-2 -ml-2" aria-label="Abrir menu"><Menu size={28} /></button>
        <div className="absolute left-1/2 -translate-x-1/2 text-center leading-tight">
          <h1 className="text-[26px] font-bold">Today</h1>
          <p className="text-[17px] font-medium">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })}</p>
        </div>
        <div className="ml-auto flex items-center">
          <button onClick={onChallenge} className="p-2" aria-label="Daily challenge"><Swords size={27} /></button>
          <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 -mr-2" aria-label="Configurações"><MoreVertical size={25} /></button>
        </div>
        {menuOpen && <div className="absolute right-3 top-14 z-50 w-44 bg-white text-zinc-700 material-shadow"><button className="block w-full px-4 py-3 text-left text-sm">Configurações do Today</button><button onClick={() => setMenuOpen(false)} className="block w-full border-t border-zinc-100 px-4 py-3 text-left text-sm">Fechar menu</button></div>}
      </div>
    </div>

    <header className="relative overflow-hidden bg-[#2196f3] text-white dark:bg-[#1565c0]">
      <div className="pointer-events-none absolute -top-20 -right-28 h-80 w-80 rotate-12 bg-white/5" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-white/[.03]" />

      <div className="relative" style={{ height: u(604) }}>
        <div className="absolute inset-x-0 bottom-0 border-t border-white/20 bg-[#1e88e5]/65" style={{ top: u(470) }} />

        <button onClick={onProfile} className="absolute flex flex-col items-center" style={{ left: u(48), top: u(43), width: u(168) }} aria-label="Abrir perfil">
          <div className="flex items-center justify-center overflow-hidden rounded-full border-2 border-white/70 bg-[#d7e7ef]" style={{ width: u(168), height: u(168) }}>{profile.avatarUrl ? <img src={profile.avatarUrl} alt="Foto do perfil" className="h-full w-full object-cover" /> : <CircleUserRound style={iconSize(148)} className="text-[#795548]" />}</div>
          <p className="w-full truncate text-center" style={{ marginTop: u(16), fontSize: u(30), lineHeight: 1.2 }}>{profile.displayName || 'Novice'}</p>
        </button>

        <div className="absolute" style={{ left: u(296), top: u(102), width: u(557), transform: 'translateY(-50%)' }}>
          <ProgressBar icon={<Heart style={iconSize(38)} fill="currentColor" className="text-[#e60000]" />} value={profile.health} max={profile.maxHealth} label={`${profile.health} / ${profile.maxHealth}`} color="#e60000" revealed={revealed} />
        </div>
        <div className="absolute" style={{ left: u(295), top: u(204), width: u(437), transform: 'translateY(-50%)' }}>
          <ProgressBar icon={<span className="font-bold" style={{ fontSize: u(32), color: '#f59e0b' }}>{profile.level}</span>} value={profile.xp} max={profile.xpToNext} label={`${profile.xp} / ${profile.xpToNext}`} color="#ffb51b" revealed={revealed} />
        </div>

        <button onClick={onPet} className="absolute flex flex-col items-center" style={{ left: u(828), top: u(129), width: u(204) }} aria-label="Abrir cuidados do pet">
          <div className="flex items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white" style={{ width: u(204), height: u(204) }}><img src={profile.petImageUrl || '/mypoli-owl.png'} alt="" className="h-full w-full object-cover" /></div>
          <p className="w-full truncate text-center" style={{ marginTop: u(14), fontSize: u(30), lineHeight: 1.2 }}>{profile.petName || 'Nomear pet'}</p>
        </button>

        <Currency x={88} top={314} icon={<Coins style={iconSize(34)} fill="currentColor" />} value={profile.coins} color="#ffe34d" />
        <Currency x={176} top={312} icon={<Diamond style={iconSize(32)} fill="currentColor" />} value={profile.diamonds} color="#d5f3ff" />

        <div className="absolute flex items-start justify-between" style={{ left: u(252), top: u(294), width: u(600) }}>
          {ATTRIBUTE_LIST.map((attribute) => {
            const Icon = ATTRIBUTE_ICONS[attribute.id];
            const level = profile.attributes[attribute.id] ?? 1;
            const currentXp = profile.attributeXp?.[attribute.id] ?? 0;
            const nextXp = attributeXpToNext(level);
            return <Attribute key={attribute.id} id={attribute.id} level={level} color={attribute.color} progress={(currentXp / nextXp) * 100} icon={<Icon style={iconSize(52)} strokeWidth={2.2} />} onClick={() => onAttribute(attribute.id)} />;
          })}
        </div>

        <div className="absolute inset-x-0 grid grid-cols-4 items-start py-2.5 text-center" style={{ top: u(470) }}>
          <Metric value={`${completedTasks}/${tasks.length}`} label="Quests Done" />
          <Metric value={`${completedHabits}/${habits.length}`} label="Habits Done" />
          <Metric value={`${formatFocus(completedFocus)}/${formatFocus(totalFocus)}`} label="Focus Time" />
          <Metric value={`${challengeActive ? Math.min(challengeIds.filter((id) => tasks.find((task) => task.id === id)?.completed).length, 3) : 0}/3`} label="Daily Challenge" />
        </div>

        <div className={`absolute inset-0 z-20 bg-[#2196f3] transition-opacity duration-700 ease-out dark:bg-[#1565c0] ${revealed ? 'pointer-events-none opacity-0' : 'opacity-100'}`} />
      </div>
    </header>
  </div>;
}

function ProgressBar({ icon, value, max, label, color, revealed }: { icon: ReactNode; value: number; max: number; label: string; color: string; revealed: boolean }) {
  const target = Math.min(100, (value / Math.max(1, max)) * 100);

  return <div className="relative" style={{ height: u(54) }}>
    <div className="h-full w-full overflow-hidden rounded-full bg-[#1264a0]">
      <div className="h-full rounded-full" style={{ width: revealed ? `${target}%` : '0%', backgroundColor: color, transition: 'width 1.2s ease-out' }} />
    </div>
    <div className="absolute left-0 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-white" style={{ width: u(72), height: u(72) }}>{icon}</div>
    <span className={`absolute inset-0 z-[5] flex items-center justify-center font-bold transition-opacity duration-300 ${revealed ? 'opacity-100' : 'opacity-0'}`} style={{ fontSize: u(27) }}>{label}</span>
  </div>;
}

function Currency({ x, top, icon, value, color }: { x: number; top: number; icon: ReactNode; value: number; color: string }) {
  return <div className="absolute flex -translate-x-1/2 flex-col items-center" style={{ left: u(x), top: u(top), color }}>
    {icon}
    <span className="font-medium" style={{ marginTop: u(8), fontSize: u(28), lineHeight: 1.1 }}>{value}</span>
  </div>;
}

function Attribute({ id, level, color, progress, icon, onClick }: { id: AttributeId; level: number; color: string; progress: number; icon: ReactNode; onClick: () => void }) {
  const safeProgress = Math.max(0, Math.min(100, progress));
  return <button onClick={onClick} className="flex flex-col items-center" style={{ width: u(96) }} aria-label={`Abrir ${id}`}>
    <span className="flex items-center justify-center rounded-full" style={{ width: u(96), height: u(96), padding: u(7), background: `conic-gradient(${color} ${safeProgress}%, rgba(255,255,255,.34) ${safeProgress}% 100%)` }}>
      <span className="flex h-full w-full items-center justify-center rounded-full bg-white" style={{ color }}>{icon}</span>
    </span>
    <span className="font-bold" style={{ marginTop: u(20), fontSize: u(30), lineHeight: 1.1 }}>{level}</span>
  </button>;
}

function Metric({ value, label }: { value: string; label: string }) {
  return <div className="text-white"><p className="text-[17px] font-medium leading-5">{value}</p><p className="text-[11px] text-white/85">{label}</p></div>;
}

function formatFocus(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h${minutes % 60 ? `${minutes % 60}m` : ''}`;
}
