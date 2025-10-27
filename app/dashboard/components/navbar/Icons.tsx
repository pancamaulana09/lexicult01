// components/icons.tsx
import { memo, ComponentProps } from 'react';
import {
  Zap,
  Award,
  Flame,
  Users,
  MessageCircle,
  Trophy,
  Info,
  Bell,
  BellDot,
  Sun,
  Moon,
  Search,
  Check,
  User,
} from 'lucide-react';

// Memoized Icons with proper TypeScript types

type IconProps = ComponentProps<typeof Zap>;

// Memoized Icons
export const MemoizedZap = memo<IconProps>((props) => <Zap {...props} className="h-5 w-5 text-amber-500" />);
MemoizedZap.displayName = 'MemoizedZap';

export const MemoizedAward = memo<IconProps>((props) => <Award {...props} className="h-5 w-5 text-amber-500" />);
MemoizedAward.displayName = 'MemoizedAward';

export const MemoizedFire = memo<IconProps>((props) => <Flame {...props} className="h-5 w-5 text-orange-500" />);
MemoizedFire.displayName = 'MemoizedFire';

export const MemoizedUsers = memo<IconProps>((props) => <Users {...props} className="h-5 w-5 text-blue-500" />);
MemoizedUsers.displayName = 'MemoizedUsers';

export const MemoizedMessageCircle = memo<IconProps>((props) => <MessageCircle {...props} className="h-5 w-5 text-green-500" />);
MemoizedMessageCircle.displayName = 'MemoizedMessageCircle';

export const MemoizedTrophy = memo<IconProps>((props) => <Trophy {...props} className="h-5 w-5 text-yellow-500" />);
MemoizedTrophy.displayName = 'MemoizedTrophy';

export const MemoizedInfo = memo<IconProps>((props) => <Info {...props} className="h-5 w-5 text-gray-500" />);
MemoizedInfo.displayName = 'MemoizedInfo';

export const MemoizedBell = memo<IconProps>((props) => <Bell {...props} className="h-[1.2rem] w-[1.2rem]" />);
MemoizedBell.displayName = 'MemoizedBell';

export const MemoizedBellDot = memo<IconProps>((props) => <BellDot {...props} className="h-[1.2rem] w-[1.2rem]" />);
MemoizedBellDot.displayName = 'MemoizedBellDot';

export const MemoizedSun = memo<IconProps>((props) => (
  <Sun
    {...props}
    className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"
  />
));
MemoizedSun.displayName = 'MemoizedSun';

export const MemoizedMoon = memo<IconProps>((props) => (
  <Moon
    {...props}
    className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"
  />
));
MemoizedMoon.displayName = 'MemoizedMoon';

export const MemoizedSearch = memo<IconProps>((props) => <Search {...props} className="h-5 w-5 text-muted-foreground" />);
MemoizedSearch.displayName = 'MemoizedSearch';

export const MemoizedCheck = memo<IconProps>((props) => <Check {...props} className="h-3 w-3" />);
MemoizedCheck.displayName = 'MemoizedCheck';

export const MemoizedUser = memo<IconProps>((props) => <User {...props} className="h-5 w-5" />);
MemoizedUser.displayName = 'MemoizedUser';
