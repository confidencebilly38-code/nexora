import { cn } from '@/lib/utils/cn';
import { Card, CardContent } from '@/components/ui/card';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    label?: string;
    positive?: boolean;
  };
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

export function StatCard({
  title,
  value,
  change,
  icon,
  trend = 'neutral',
  className,
}: StatCardProps) {
  return (
    <Card className={cn('relative overflow-hidden', className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="mt-1 text-3xl font-bold tracking-tight">{value}</p>
            {change && (
              <div className="mt-2 flex items-center gap-1">
                <span
                  className={cn(
                    'text-sm font-medium',
                    change.positive
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  )}
                >
                  {change.positive ? '+' : ''}{change.value}%
                </span>
                <span className="text-sm text-muted-foreground">
                  {change.label || 'vs last period'}
                </span>
              </div>
            )}
          </div>
          {icon && (
            <div className={cn('text-muted-foreground/30', trend === 'up' && 'text-green-500', trend === 'down' && 'text-red-500')}>
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}