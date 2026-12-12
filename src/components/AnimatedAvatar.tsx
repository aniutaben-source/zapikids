import React from 'react';
import { AvatarId } from '../types';

interface AnimatedAvatarProps {
  avatarId: AvatarId;
  color?: string;
  mood?: 'idle' | 'happy' | 'thinking' | 'celebrating';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  stickers?: string[];
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
  xl: 'w-32 h-32',
};

export const AVATAR_OPTIONS: { id: AvatarId; label: string; defaultColor: string }[] = [
  { id: 'fox', label: 'Zorro Explorador', defaultColor: '#F97316' },
  { id: 'owl', label: 'Búho Astrónomo', defaultColor: '#0EA5E9' },
  { id: 'dragon', label: 'Dragón Curioso', defaultColor: '#10B981' },
  { id: 'astronaut', label: 'Conejo Espacial', defaultColor: '#F59E0B' },
];

export const STICKER_CATALOG: { id: string; emoji: string; name: string; cost: number }[] = [
  { id: 'crown-stars', emoji: '👑', name: 'Corona Estelar', cost: 0 },
  { id: 'rocket-badge', emoji: '🚀', name: 'Cohete Orión', cost: 10 },
  { id: 'butterfly-friend', emoji: '🦋', name: 'Oruga Mariposa', cost: 20 },
  { id: 'telescope', emoji: '🔭', name: 'Telescopio Solar', cost: 30 },
  { id: 'rainbow-book', emoji: '📖', name: 'Libro Mágico', cost: 40 },
  { id: 'polyglot-medal', emoji: '🌍', name: 'Explorador Global', cost: 60 },
  { id: 'planet-ring', emoji: '🪐', name: 'Anillo de Saturno', cost: 80 },
  { id: 'golden-owl', emoji: '🏅', name: 'Medalla Sabia', cost: 100 },
];

export const AnimatedAvatar: React.FC<AnimatedAvatarProps> = ({
  avatarId,
  color,
  mood = 'idle',
  size = 'md',
  stickers = [],
  className = '',
}) => {
  const baseColor =
    color || AVATAR_OPTIONS.find((a) => a.id === avatarId)?.defaultColor || '#F97316';

  const moodClass =
    mood === 'celebrating' || mood === 'happy'
      ? 'animate-hop-cheer'
      : mood === 'thinking'
      ? 'animate-wiggle-gentle'
      : 'animate-float-slow';

  const eyeHeight = mood === 'happy' || mood === 'celebrating' ? 3 : 5;
  const topSticker = stickers.length > 0 ? STICKER_CATALOG.find((s) => s.id === stickers[stickers.length - 1]) : null;

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${SIZE_MAP[size]} ${className}`}>
      <svg
        viewBox="0 0 120 120"
        className={`w-full h-full drop-shadow-sm ${moodClass}`}
        aria-hidden="true"
      >
        <circle cx="60" cy="64" r="48" fill={baseColor} opacity="0.16" />
        <circle cx="60" cy="64" r="42" fill="#FFFFFF" stroke={baseColor} strokeWidth="4" />

        {avatarId === 'fox' && (
          <g>
            <polygon points="24,42 36,14 50,34" fill={baseColor} />
            <polygon points="96,42 84,14 70,34" fill={baseColor} />
            <polygon points="30,38 37,22 45,34" fill="#FED7AA" />
            <polygon points="90,38 83,22 75,34" fill="#FED7AA" />
            <ellipse cx="60" cy="66" rx="34" ry="30" fill={baseColor} />
            <path d="M28 70 Q60 95 92 70 Q84 96 60 96 Q36 96 28 70 Z" fill="#FFFBEB" />
            <circle cx="47" cy="60" r={eyeHeight} fill="#1E293B" />
            <circle cx="73" cy="60" r={eyeHeight} fill="#1E293B" />
            <circle cx="48.5" cy="58.5" r="1.5" fill="#FFFFFF" />
            <circle cx="74.5" cy="58.5" r="1.5" fill="#FFFFFF" />
            <ellipse cx="60" cy="70" rx="5" ry="3.5" fill="#1E293B" />
            {mood === 'celebrating' || mood === 'happy' ? (
              <path d="M51 77 Q60 86 69 77" fill="none" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
            ) : (
              <path d="M54 78 Q60 82 66 78" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
            )}
            <circle cx="38" cy="71" r="4.5" fill="#FDA4AF" opacity="0.7" />
            <circle cx="82" cy="71" r="4.5" fill="#FDA4AF" opacity="0.7" />
          </g>
        )}

        {avatarId === 'owl' && (
          <g>
            <polygon points="28,36 38,18 48,34" fill={baseColor} />
            <polygon points="92,36 82,18 72,34" fill={baseColor} />
            <ellipse cx="60" cy="66" rx="35" ry="32" fill={baseColor} />
            <circle cx="46" cy="58" r="13" fill="#FFFBEB" />
            <circle cx="74" cy="58" r="13" fill="#FFFBEB" />
            <circle cx="46" cy="58" r={eyeHeight + 1} fill="#1E293B" />
            <circle cx="74" cy="58" r={eyeHeight + 1} fill="#1E293B" />
            <circle cx="48" cy="56" r="1.8" fill="#FFFFFF" />
            <circle cx="76" cy="56" r="1.8" fill="#FFFFFF" />
            <polygon points="55,66 65,66 60,76" fill="#F59E0B" />
            <ellipse cx="60" cy="86" rx="18" ry="10" fill="#E0F2FE" />
          </g>
        )}

        {avatarId === 'dragon' && (
          <g>
            <path d="M40 30 Q45 14 52 28" fill="#F59E0B" />
            <path d="M80 30 Q75 14 68 28" fill="#F59E0B" />
            <circle cx="32" cy="46" r="9" fill={baseColor} />
            <circle cx="88" cy="46" r="9" fill={baseColor} />
            <ellipse cx="60" cy="66" rx="34" ry="30" fill={baseColor} />
            <ellipse cx="60" cy="78" rx="22" ry="15" fill="#D1FAE5" />
            <circle cx="47" cy="58" r={eyeHeight} fill="#1E293B" />
            <circle cx="73" cy="58" r={eyeHeight} fill="#1E293B" />
            <circle cx="48.5" cy="56.5" r="1.5" fill="#FFFFFF" />
            <circle cx="74.5" cy="56.5" r="1.5" fill="#FFFFFF" />
            <circle cx="53" cy="70" r="2" fill="#065F46" />
            <circle cx="67" cy="70" r="2" fill="#065F46" />
            <path d="M49 79 Q60 87 71 79" fill="none" stroke="#065F46" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {avatarId === 'astronaut' && (
          <g>
            <ellipse cx="44" cy="24" rx="7" ry="18" fill="#FFFBEB" stroke={baseColor} strokeWidth="3" />
            <ellipse cx="76" cy="24" rx="7" ry="18" fill="#FFFBEB" stroke={baseColor} strokeWidth="3" />
            <ellipse cx="44" cy="25" rx="3" ry="11" fill="#FDE68A" />
            <ellipse cx="76" cy="25" rx="3" ry="11" fill="#FDE68A" />
            <circle cx="60" cy="66" r="33" fill="#FFFBEB" stroke={baseColor} strokeWidth="4" />
            <rect x="33" y="45" width="54" height="36" rx="18" fill="#0EA5E9" opacity="0.22" />
            <circle cx="48" cy="61" r={eyeHeight} fill="#1E293B" />
            <circle cx="72" cy="61" r={eyeHeight} fill="#1E293B" />
            <circle cx="49.5" cy="59.5" r="1.5" fill="#FFFFFF" />
            <circle cx="73.5" cy="59.5" r="1.5" fill="#FFFFFF" />
            <polygon points="57,69 63,69 60,73" fill="#FB7185" />
            <path d="M52 77 Q60 83 68 77" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}
      </svg>

      {topSticker && size !== 'sm' && (
        <span
          title={topSticker.name}
          className="absolute -top-1 -right-1 text-lg leading-none select-none drop-shadow-sm"
        >
          {topSticker.emoji}
        </span>
      )}
    </div>
  );
};
