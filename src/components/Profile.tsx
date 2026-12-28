import { useState, type ReactNode } from 'react';
import { ArrowLeft, Camera, CircleUserRound, Coins, Diamond, Heart, MoreVertical, Pencil, Save, Shield, Star } from 'lucide-react';
import type { PlayerProfile } from '@/types';
import { ATTRIBUTE_LIST, attributeXpToNext } from '@/types';
import type { LucideIcon } from 'lucide-react';

interface Props {
  profile: PlayerProfile;
  onBack: () => void;
  onSave: (displayName: string, bio: string, avatarUrl: string) => void;
}

const ATTRIBUTE_ICONS: LucideIcon[] = [Shield, Star, Heart, Star, Diamond, CircleUserRound];

export default function Profile({ profile, onBack, onSave }: Props) {
  const [editing, setEditing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [displayName, setDisplayName] = useState(profile.displayName || 'Novice');
  const [bio, setBio] = useState(profile.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');

  const save = () => {
    if (!displayName.trim()) return;
    onSave(displayName.trim(), bio.trim(), avatarUrl);
    setEditing(false);
  };

  const cancel = () => {
    setDisplayName(profile.displayName || 'Novice');
    setBio(profile.bio || '');
    setAvatarUrl(profile.avatarUrl || '');
    setEditing(false);
  };

  const chooseAvatar = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatarUrl(typeof reader.result === 'string' ? reader.result : '');
    reader.readAsDataURL(file);
  };

  const visibleAvatar = editing ? avatarUrl : profile.avatarUrl;

  return <div className="min-h-dvh bg-[#eaf5fc] pb-8 dark:bg-zinc-950">
    <header className="sticky top-0 z-30 bg-[#2196f3] text-white material-shadow dark:bg-[#1565c0]">
      <div className="flex h-14 items-center px-4">
        <button onClick={onBack} className="-ml-2 p-2" aria-label="Voltar"><ArrowLeft size={26} /></button>
        <h1 className="ml-2 flex-1 text-[21px] font-medium">Perfil</h1>
        {editing ? <button onClick={save} disabled={!displayName.trim()} className="px-2 text-sm font-bold disabled:opacity-40" aria-label="Salvar perfil">SALVAR</button> : <button onClick={() => setEditing(true)} className="px-2 text-sm font-bold" aria-label="Editar perfil">EDITAR</button>}
        <div className="relative">
          <button onClick={() => setMenuOpen(!menuOpen)} className="-mr-2 p-2" aria-label="Mais opções"><MoreVertical size={23} /></button>
          {menuOpen && <div className="absolute right-0 top-12 z-40 w-40 bg-white text-sm text-zinc-700 material-shadow dark:bg-zinc-800 dark:text-zinc-100"><button onClick={() => { setMenuOpen(false); if (editing) cancel(); else setEditing(true); }} className="block w-full px-4 py-3 text-left">{editing ? 'Cancelar' : 'Editar perfil'}</button><button onClick={() => setMenuOpen(false)} className="block w-full border-t border-zinc-100 px-4 py-3 text-left dark:border-zinc-700">Fechar</button></div>}
        </div>
      </div>
    </header>

    <main className="mx-auto max-w-md overflow-hidden bg-white shadow-sm dark:bg-zinc-900">
      <section className="px-5 pb-5 pt-6">
        <div className="flex items-center gap-4">
          <label className={`relative flex h-24 w-24 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border-4 border-[#90caf9] bg-[#d7e7ef] ${editing ? 'ring-4 ring-blue-100 dark:ring-blue-950' : ''}`}>
            {visibleAvatar ? <img src={visibleAvatar} alt="Foto do perfil" className="h-full w-full object-cover" /> : <CircleUserRound size={76} className="text-[#795548]" />}
            {editing && <span className="absolute inset-0 flex items-center justify-center bg-black/35 text-white"><Camera size={25} /></span>}
            <input type="file" accept="image/*" onChange={chooseAvatar} className="sr-only" aria-label="Adicionar foto de usuário" />
          </label>
          <div className="min-w-0 flex-1">
            {editing ? <input value={displayName} maxLength={50} onChange={(event) => setDisplayName(event.target.value)} className="w-full border-b-2 border-[#2196f3] bg-transparent py-1 text-xl font-semibold outline-none dark:text-white" aria-label="Nome" /> : <h2 className="truncate text-[22px] font-semibold text-zinc-900 dark:text-white">{profile.displayName || 'Novice'}</h2>}
            {!editing && <p className="mt-1 line-clamp-2 text-sm text-zinc-500 dark:text-zinc-400">{profile.bio || 'Adicione uma bio para contar um pouco sobre você.'}</p>}
            {editing && <p className="mt-2 text-xs text-zinc-400">Toque na foto para escolher uma imagem</p>}
            <div className="mt-3 flex items-center gap-4 text-sm"><span className="flex items-center gap-1 text-[#ffb300]"><Coins size={17} fill="currentColor" />{profile.coins}</span><span className="flex items-center gap-1 text-[#42a5f5]"><Diamond size={17} fill="currentColor" />{profile.diamonds}</span><span className="flex items-center gap-1 text-[#ff9800]"><Star size={17} fill="currentColor" />Nv. {profile.level}</span></div>
          </div>
        </div>
        {editing && <label className="mt-5 block text-sm font-medium text-zinc-600 dark:text-zinc-300">Bio<textarea value={bio} maxLength={250} onChange={(event) => setBio(event.target.value)} rows={2} className="mt-1 w-full resize-none border-b-2 border-zinc-300 bg-transparent px-1 py-2 text-sm outline-none focus:border-[#2196f3] dark:border-zinc-600" /></label>}
      </section>

      <section className="border-y border-zinc-100 px-5 py-5 dark:border-zinc-800">
        <Progress icon={<Heart size={18} fill="currentColor" />} label="Vida" value={profile.health} max={profile.maxHealth} color="#e53935" />
        <Progress icon={<Star size={18} fill="currentColor" />} label="Experiência" value={profile.xp} max={profile.xpToNext} color="#ffb300" />
      </section>

      <section className="px-5 py-5">
        <div className="flex items-center justify-between"><h2 className="text-[14px] font-bold tracking-[0.12em] text-[#168bea]">ATRIBUTOS</h2><span className="text-xs text-zinc-400">NÍVEL ATUAL</span></div>
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5">{ATTRIBUTE_LIST.map((attribute, index) => <AttributeRow key={attribute.id} attribute={attribute} profile={profile} Icon={ATTRIBUTE_ICONS[index]} />)}</div>
      </section>

      <section className="border-t border-zinc-100 px-5 py-5 dark:border-zinc-800">
        <h2 className="text-[14px] font-bold tracking-[0.12em] text-[#168bea]">JORNADA</h2>
        <div className="mt-4 grid grid-cols-3 divide-x divide-zinc-200 text-center dark:divide-zinc-700"><Stat value={profile.level} label="Nível" color="text-[#ff9800]" /><Stat value={profile.xp} label="XP atual" color="text-[#2196f3]" /><Stat value={profile.xpToNext - profile.xp} label="XP restante" color="text-[#4caf50]" /></div>
      </section>

      <section className="flex items-center gap-4 border-t border-zinc-100 px-5 py-5 dark:border-zinc-800"><img src={profile.petImageUrl || '/mypoli-owl.png'} alt={profile.petName || 'Seu pet'} className="h-16 w-16 rounded-full bg-[#dff1fc] object-cover" /><div><p className="text-xs uppercase tracking-[0.14em] text-zinc-400">Companheiro</p><p className="mt-1 text-lg text-zinc-800 dark:text-white">{profile.petName || 'Nomear pet'}</p></div></section>
    </main>
  </div>;
}

function AttributeRow({ attribute, profile, Icon }: { attribute: typeof ATTRIBUTE_LIST[number]; profile: PlayerProfile; Icon: LucideIcon }) {
  const level = profile.attributes[attribute.id] ?? 1;
  const xp = profile.attributeXp?.[attribute.id] ?? 0;
  const next = attributeXpToNext(level);
  const progress = Math.min(100, (xp / Math.max(1, next)) * 100);
  return <div className="min-w-0"><div className="flex items-center gap-2 text-[13px] text-zinc-600 dark:text-zinc-300"><Icon size={17} style={{ color: attribute.color }} /><span className="truncate">{attribute.label}</span></div><div className="mt-2 flex items-center gap-2"><span className="rounded-full px-2 py-0.5 text-[11px] font-medium text-white" style={{ backgroundColor: attribute.color }}>Lv {level}</span><div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"><div className="h-full rounded-full" style={{ width: `${progress}%`, backgroundColor: attribute.color }} /></div></div><p className="mt-1 text-right text-[11px] text-zinc-400">{xp}/{next}</p></div>;
}

function Stat({ value, label, color }: { value: number; label: string; color: string }) {
  return <div className={color}><p className="text-xl font-semibold">{value}</p><p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{label}</p></div>;
}

function Progress({ icon, label, value, max, color }: { icon: ReactNode; label: string; value: number; max: number; color: string }) {
  const percentage = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return <div className="mt-3 first:mt-0"><div className="mb-1 flex justify-between text-sm text-zinc-600 dark:text-zinc-300"><span className="flex items-center gap-2" style={{ color }}>{icon}<span className="text-zinc-600 dark:text-zinc-300">{label}</span></span><span>{value}/{max}</span></div><div className="h-3 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700"><div className="h-full rounded-full transition-all" style={{ width: `${percentage}%`, backgroundColor: color }} /></div></div>;
}
