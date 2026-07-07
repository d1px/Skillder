import { type SessionStatus } from '@skillder/shared';
import { Ban, Check, CheckCheck, Clock, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const META: Record<SessionStatus, { label: string; tone: string; icon: typeof Clock }> = {
  proposed: { label: 'Proposed', tone: 'bg-warning-bg text-warning-fg', icon: Clock },
  accepted: { label: 'Accepted', tone: 'bg-success-bg text-success-fg', icon: Check },
  completed: { label: 'Completed', tone: 'bg-info-bg text-info-fg', icon: CheckCheck },
  declined: { label: 'Declined', tone: 'bg-error-bg text-error-fg', icon: X },
  cancelled: { label: 'Cancelled', tone: 'bg-surface-2 text-muted', icon: Ban },
};

const SessionStatusBadge = ({ status }: { status: SessionStatus }) => {
  const { label, tone, icon: Icon } = META[status];
  return (
    <Badge className={tone}>
      <Icon size={12} strokeWidth={2.5} aria-hidden />
      {label}
    </Badge>
  );
};

export { SessionStatusBadge };
