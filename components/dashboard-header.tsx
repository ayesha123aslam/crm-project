interface DashboardHeaderProps {
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}

export function DashboardHeader({ title, subtitle, children }: DashboardHeaderProps) {
  return (
    <div className="bg-gradient-to-r from-teal-500/10 to-cyan-600/10 dark:from-teal-900/20 dark:to-cyan-900/20 border-b border-slate-200 dark:border-slate-800">
      <div className="px-6 md:px-8 py-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-2">{title}</h1>
            <p className="text-slate-600 dark:text-slate-400">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
