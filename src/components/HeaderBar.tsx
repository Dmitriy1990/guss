import type { ReactNode } from 'react';

import type { AuthUser } from '../types';

interface HeaderBarProps {
  title: string;
  user?: AuthUser | null;
  rightSlot?: ReactNode;
}

export function HeaderBar({ title, user, rightSlot }: HeaderBarProps) {
  return (
    <div className="header-bar ellipsis">
      <div className="header-bar__title">{title}</div>
      <div className="header-bar__spacer" />
      <div className="header-bar__user ellipsis">{user ? user.username : 'Гость'}</div>
      {rightSlot && <div className="header-bar__actions">{rightSlot}</div>}
    </div>
  );
}
