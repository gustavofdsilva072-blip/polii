import { useState, type ChangeEvent } from 'react';
import { ArrowLeft, Camera, Heart, MoreVertical, Pencil, Sparkles } from 'lucide-react';
import { useLocalStorage } from '@/lib/useLocalStorage';

interface PetState {
  mood: number;
  energy: number;
  lastFed: string;
  lastWashed: string;
}

interface Props {
  onBack?: () => void;
  petName: string;
  petImageUrl?: string;
  onPetNameChange: (name: string) => void;
  onPetImageChange: (image: string) => void;
}

export default function Pet({ onBack, petName, petImageUrl, onPetNameChange, onPetImageChange }: Props) {
  const [pet, setPet] = useLocalStorage<PetState>('mypoli.pet', { mood: 60, energy: 60, lastFed: '', lastWashed: '' });
  const [naming, setNaming] = useState(false);
  const [draftName, setDraftName] = useState(petName);

  const chooseImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onPetImageChange(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const saveName = () => {
    if (draftName.trim()) onPetNameChange(draftName.trim());
    setNaming(false);
  };

  return <div className="min-h-dvh bg-[#dff1fc] pb-8 dark:bg-zinc-950">
    <header className="sticky top-0 z-30 bg-[#2196f3] text-white material-shadow dark:bg-[#1565c0]">
      <div className="flex h-14 items-center px-4"><button onClick={onBack} className="-ml-2 p-2" aria-label="Voltar"><ArrowLeft size={27} /></button><h1 className="ml-2 flex-1 truncate text-[21px] font-medium">{petName || 'Meu pet'}</h1><label className="p-2" aria-label="Adicionar imagem do pet"><Camera size={22} /><input type="file" accept="image/*" onChange={chooseImage} className="sr-only" /></label><button className="-mr-2 p-2" aria-label="Mais opções"><MoreVertical size={24} /></button></div>
    </header>

    <main className="mx-auto max-w-md">
      <section className="overflow-hidden rounded-b-2xl bg-white shadow-sm dark:bg-zinc-900">
        <div className="px-4 pb-5 pt-4">
          <PetMeter icon={<Heart size={25} fill="currentColor" />} value={pet.mood} label="Humor" color="#ef5350" />
          <PetMeter icon={<Sparkles size={25} />} value={pet.energy} label="Energia" color="#fdd835" />
          <div className="mt-5 grid grid-cols-3 gap-3 text-center text-sm text-zinc-600 dark:text-zinc-300"><PetBonus icon="♥" label="+80%" color="#ef5350" /><PetBonus icon="★" label="+100%" color="#fbc02d" /><PetBonus icon="✦" label="+40%" color="#4caf50" /></div>
        </div>
      </section>

      <section className="relative mt-3 min-h-[570px] overflow-hidden bg-gradient-to-b from-[#cceafd] via-[#e5f6ff] to-[#8ec8ee] px-4 pt-7 dark:from-[#12334a] dark:via-[#102b3b] dark:to-[#1c536d]">
        <div className="absolute bottom-0 left-[-10%] h-32 w-[120%] rounded-[50%] bg-[#e9bd62]" />
        <div className="absolute bottom-0 left-[-20%] h-12 w-[140%] rounded-[50%] bg-[#8cc8ec]/90" />
        <label className="relative z-10 mx-auto flex h-64 w-64 cursor-pointer items-center justify-center overflow-hidden rounded-full border-4 border-white/75 bg-white/80 shadow-xl">
          <img src={petImageUrl || '/mypoli-owl.png'} alt={petName || 'Seu pet'} className="h-full w-full object-cover" />
          <span className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#2196f3] text-white shadow-lg"><Pencil size={19} /></span>
          <input type="file" accept="image/*" onChange={chooseImage} className="sr-only" aria-label="Adicionar imagem do pet" />
        </label>
        {naming ? <div className="relative z-10 mx-auto mt-5 flex max-w-xs justify-center gap-2"><input autoFocus value={draftName} onChange={(event) => setDraftName(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && saveName()} className="w-40 rounded-md bg-white px-3 py-2 text-center text-zinc-900 outline-none" /><button onClick={saveName} className="rounded-md bg-[#2196f3] px-3 py-2 text-sm font-bold text-white">OK</button></div> : <button onClick={() => { setDraftName(petName); setNaming(true); }} className="relative z-10 mx-auto mt-5 block text-2xl font-medium text-zinc-800 dark:text-white">{petName || 'Nomear pet'}</button>}
        <p className="relative z-10 mt-1 text-center text-sm text-zinc-600 dark:text-zinc-300">Seu companheiro de produtividade</p>
      </section>
    </main>
  </div>;
}

function PetMeter({ icon, value, label, color }: { icon: React.ReactNode; value: number; label: string; color: string }) {
  return <div className="mt-4 first:mt-0"><div className="flex items-center gap-3"><span style={{ color }}>{icon}</span><div className="h-4 flex-1 overflow-hidden bg-zinc-200 dark:bg-zinc-700"><div className="h-full transition-all" style={{ width: `${value}%`, backgroundColor: color }} /></div><span className="w-16 text-right text-sm text-zinc-500 dark:text-zinc-400">{value}/100</span></div><p className="mt-1 pl-9 text-sm text-zinc-500 dark:text-zinc-400">{label}</p></div>;
}

function PetBonus({ icon, label, color }: { icon: string; label: string; color: string }) {
  return <div className="flex items-center justify-center gap-2 text-lg"><span className="text-2xl" style={{ color }}>{icon}</span><span>{label}</span></div>;
}
