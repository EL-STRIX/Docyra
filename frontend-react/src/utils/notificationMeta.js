const CATEGORY_MAP = {
  appointment: {
    label: 'Appointment',
    badgeClass: 'bg-brand-primary-light text-brand-primary border-brand-primary/20',
  },
  family: {
    label: 'Family',
    badgeClass: 'bg-neutral-bg text-neutral-text-primary border-neutral-border',
  },
  security: {
    label: 'Security',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/80',
  },
  profile: {
    label: 'Profile',
    badgeClass: 'bg-neutral-bg text-neutral-text-secondary border-neutral-border',
  },
  waitlist: {
    label: 'Waitlist',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  },
  review: {
    label: 'Review',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/80',
  },
  system: {
    label: 'System',
    badgeClass: 'bg-neutral-bg text-neutral-text-secondary border-neutral-border',
  },
};

export function getCategoryMeta(category) {
  return CATEGORY_MAP[category] || CATEGORY_MAP.system;
}
