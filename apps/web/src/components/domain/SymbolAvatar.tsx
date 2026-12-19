import { Avatar } from '@/components/shared/Avatar';

type SymbolAvatarProps = {
  symbol: string;
  /** From the view model (`avatarIndex`): same symbol, same colour. */
  colorIndex: number;
  className?: string;
};

/** Ticker initials (first two letters) on the symbol's palette colour. */
export function SymbolAvatar({ symbol, colorIndex, className }: SymbolAvatarProps) {
  return (
    <Avatar
      initials={symbol.slice(0, 2).toUpperCase()}
      colorIndex={colorIndex}
      className={className}
    />
  );
}
