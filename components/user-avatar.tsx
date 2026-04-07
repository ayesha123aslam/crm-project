import { cn } from '@/lib/utils';

interface UserAvatarProps {
  name?: string;
  avatar?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function UserAvatar({
  name = 'User',
  avatar,
  size = 'md',
  className,
}: UserAvatarProps) {
  const sizeClass = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
  };

  // Get initials from name
  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  // Color variations
  const colors = [
    'bg-blue-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-teal-500',
    'bg-orange-500',
    'bg-green-500',
  ];

  // Consistent color based on name
  const colorIndex = name.charCodeAt(0) % colors.length;
  const bgColor = colors[colorIndex];

  if (avatar && avatar.includes('👨') || avatar?.includes('👩')) {
    return (
      <div
        className={cn(
          sizeClass[size],
          'rounded-full flex items-center justify-center text-2xl',
          className
        )}
      >
        {avatar}
      </div>
    );
  }

  return (
    <div
      className={cn(
        sizeClass[size],
        'rounded-full flex items-center justify-center font-semibold text-white',
        bgColor,
        className
      )}
    >
      {initials}
    </div>
  );
}
