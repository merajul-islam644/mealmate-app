import { ReactNode } from 'react';

export function Button({
  children, onClick, variant = 'primary', type = 'button', className = '', disabled,
}: {
  children: ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  type?: 'button' | 'submit'; className?: string; disabled?: boolean;
}) {
  const styles = {
    primary: 'bg-orange-600 text-white hover:bg-orange-700 shadow-sm',
    secondary: 'bg-orange-100 text-orange-700 hover:bg-orange-200',
    ghost: 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-600 dark:hover:bg-stone-700',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  }[variant];
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-orange-400 disabled:opacity-50 disabled:cursor-not-allowed ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export function Input({ id, value, onChange, placeholder, type = 'text', maxLength, min }: {
  id?: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string; type?: string; maxLength?: number; min?: number;
}) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      min={min}
      maxLength={maxLength}
      placeholder={placeholder}
      onChange={onChange}
      className="w-full rounded-lg border border-slate-300 dark:border-stone-600 bg-white dark:bg-stone-800 dark:text-stone-100 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-400/30"
    />
  );
}

export function Textarea({ id, value, onChange, placeholder, rows = 4 }: {
  id?: string; value: string; onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  placeholder?: string; rows?: number;
}) {
  return (
    <textarea
      id={id}
      rows={rows}
      value={value}
      placeholder={placeholder}
      onChange={onChange}
      className="w-full rounded-lg border border-slate-300 dark:border-stone-600 bg-white dark:bg-stone-800 dark:text-stone-100 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-400/30"
    />
  );
}

export function EmptyState({ icon, title, hint, action }: { icon: string; title: string; hint: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center bg-white rounded-2xl border border-slate-200 dark:border-stone-600 border-dashed dark:bg-stone-800 dark:border-stone-600">
      <div className="text-5xl mb-4" aria-hidden>{icon}</div>
      <h3 className="text-lg font-semibold text-slate-800 dark:text-stone-100">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-stone-400 mt-1 max-w-sm">{hint}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Badge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block bg-emerald-100 text-emerald-700 text-xs font-medium px-2 py-0.5 rounded-full">
      {children}
    </span>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block bg-orange-100 text-orange-700 text-xs font-medium px-2 py-0.5 rounded-full">
      {children}
    </span>
  );
}
