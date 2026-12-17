import {
  Bell,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Users,
  User,
  ShieldCheck,
  Star,
} from 'lucide-react';

export function NotificationIcon({ type, category, className = 'w-4 h-4' }) {
  switch (type) {
    case 'appointment:created':
      return <CheckCircle2 className={`${className} text-emerald-600`} strokeWidth={1.5} />;
    case 'appointment:cancelled':
      return <XCircle className={`${className} text-rose-600`} strokeWidth={1.5} />;
    case 'appointment:rescheduled':
    case 'appointment:statusChanged':
      return <Clock className={`${className} text-brand-primary`} strokeWidth={1.5} />;
    case 'appointment:reminder':
      return <Calendar className={`${className} text-brand-primary`} strokeWidth={1.5} />;
    case 'waitlist:slotAvailable':
      return <CheckCircle2 className={`${className} text-emerald-600`} strokeWidth={1.5} />;
    case 'waitlist:joined':
    case 'waitlist:removed':
      return <Clock className={`${className} text-amber-600`} strokeWidth={1.5} />;
    case 'dependent:created':
    case 'dependent:deleted':
      return <Users className={`${className} text-brand-primary`} strokeWidth={1.5} />;
    case 'profile:updated':
    case 'profile:consent_updated':
      return <User className={`${className} text-neutral-text-primary`} strokeWidth={1.5} />;
    case 'security:2fa_enabled':
    case 'security:2fa_disabled':
    case 'security:tip':
    case 'gdpr:exported':
      return <ShieldCheck className={`${className} text-brand-primary`} strokeWidth={1.5} />;
    case 'review:submitted':
      return <Star className={`${className} text-brand-accent`} strokeWidth={1.5} />;
    default:
      if (category === 'appointment') {
        return <Calendar className={`${className} text-brand-primary`} strokeWidth={1.5} />;
      }
      if (category === 'family') {
        return <Users className={`${className} text-brand-primary`} strokeWidth={1.5} />;
      }
      if (category === 'security') {
        return <ShieldCheck className={`${className} text-brand-primary`} strokeWidth={1.5} />;
      }
      if (category === 'profile') {
        return <User className={`${className} text-neutral-text-primary`} strokeWidth={1.5} />;
      }
      if (category === 'waitlist') {
        return <Clock className={`${className} text-amber-600`} strokeWidth={1.5} />;
      }
      return <Bell className={`${className} text-brand-primary`} strokeWidth={1.5} />;
  }
}

export default NotificationIcon;
