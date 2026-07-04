import { SearchX, type LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  body: string;
  action?: React.ReactNode;
}

/** Dashed-border empty state with a gradient icon tile (prototype EmptyState). */
const EmptyState = ({ icon: Icon = SearchX, title, body, action }: EmptyStateProps) => (
  <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border-strong bg-surface p-12 text-center">
    <span className="inline-flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-soft text-primary-600">
      <Icon size={28} aria-hidden />
    </span>
    <h3 className="text-lg font-bold text-ink">{title}</h3>
    <p className="m-0 max-w-[340px] text-muted">{body}</p>
    {action}
  </div>
);

export { EmptyState };
