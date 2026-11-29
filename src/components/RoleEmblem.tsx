import { useState } from 'react';
import { Briefcase, Gavel, Scale } from 'lucide-react';
import { RoleId } from '../types/game';

const EMBLEM_SRC: Record<RoleId, string> = {
  plaintiff: '/src/assets/images/emblem_plaintiff_1795898379799.jpg',
  defense: '/src/assets/images/emblem_defense_1795898380202.jpg',
  judge: '/src/assets/images/emblem_judge_1795898380762.jpg',
};

const ROLE_ALT: Record<RoleId, string> = {
  plaintiff: 'Plaintiff counsel leather briefcase emblem',
  defense: 'Defense counsel scales and fountain pen emblem',
  judge: 'Presiding judge walnut gavel emblem',
};

interface RoleEmblemProps {
  role: RoleId;
  size?: 'sm' | 'md' | 'lg';
}

export function RoleEmblem({ role, size = 'md' }: RoleEmblemProps) {
  const [imgError, setImgError] = useState(false);

  const sizeClass =
    size === 'sm'
      ? 'w-10 h-10 rounded-lg'
      : size === 'lg'
        ? 'w-20 h-20 rounded-xl'
        : 'w-14 h-14 rounded-xl';

  const iconSize = size === 'sm' ? 'w-5 h-5' : size === 'lg' ? 'w-9 h-9' : 'w-6 h-6';

  const fallbackBg =
    role === 'plaintiff'
      ? 'bg-red-950/70 border-red-700/40 text-red-300'
      : role === 'defense'
        ? 'bg-blue-950/70 border-blue-700/40 text-blue-300'
        : 'bg-amber-950/70 border-amber-600/40 text-amber-300';

  if (imgError) {
    return (
      <div
        className={`${sizeClass} ${fallbackBg} border flex items-center justify-center shrink-0`}
        aria-label={ROLE_ALT[role]}
      >
        {role === 'plaintiff' && <Briefcase className={iconSize} />}
        {role === 'defense' && <Scale className={iconSize} />}
        {role === 'judge' && <Gavel className={iconSize} />}
      </div>
    );
  }

  return (
    <img
      src={EMBLEM_SRC[role]}
      alt={ROLE_ALT[role]}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${sizeClass} object-cover border border-slate-700/70 shrink-0 bg-slate-900`}
    />
  );
}
