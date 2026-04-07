import { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  change?: number;
  changeType?: 'increase' | 'decrease';
  gradient?: 'primary' | 'secondary' | 'accent';
  className?: string;
}

export function MetricCard({
  title,
  value,
  icon,
  change,
  changeType = 'increase',
  gradient = 'primary',
  className,
}: MetricCardProps) {
  const gradientClass = {
    primary: 'from-blue-500 to-purple-600',
    secondary: 'from-teal-500 to-cyan-600',
    accent: 'from-pink-500 to-orange-500',
  };

  const showChange = change !== undefined && change !== 0;

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl p-6 transition-all duration-300 hover:shadow-lg hover:scale-105 cursor-pointer',
        'bg-gradient-to-br',
        gradientClass[gradient],
        'text-white',
        className
      )}
    >
      {/* Background pattern */}
      <div className="absolute top-0 right-0 opacity-10">
        <div className="w-40 h-40 rounded-full blur-3xl"></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        <div className="flex items-start justify-between mb-4">
          <p className="text-sm font-medium opacity-90">{title}</p>
          {icon && <div className="text-2xl">{icon}</div>}
        </div>

        <div className="space-y-3">
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold">{value}</h3>
            {showChange && (
              <div
                className={cn(
                  'flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded',
                  changeType === 'increase'
                    ? 'bg-green-400/30 text-green-100'
                    : 'bg-red-400/30 text-red-100'
                )}
              >
                {changeType === 'increase' ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {Math.abs(change)}%
              </div>
            )}
          </div>
          {showChange && (
            <p className="text-xs opacity-75">
              {changeType === 'increase' ? 'Increased' : 'Decreased'} from last month
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
