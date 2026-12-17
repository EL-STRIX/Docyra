import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trash2,
  CheckCheck,
  ArrowRight,
  Inbox,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';
import useSocket from '../../context/useSocket.js';
import { getCategoryMeta } from '../../utils/notificationMeta.js';
import NotificationIcon from '../../components/common/NotificationIcon.jsx';

export function NotificationsPage() {
  const {
    notifications = [],
    unreadCount = 0,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearNotifications,
  } = useSocket() || {};

  const [activeTab, setActiveTab] = useState('all');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const formatTimestamp = (dateString) => {
    try {
      const date = new Date(dateString);
      if (isToday(date)) {
        return `Today at ${format(date, 'hh:mm a')}`;
      }
      if (isYesterday(date)) {
        return `Yesterday at ${format(date, 'hh:mm a')}`;
      }
      return format(date, 'dd MMM yyyy, hh:mm a');
    } catch {
      return 'Recent';
    }
  };

  const filteredNotifications = notifications.filter((notif) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'unread') return !notif.read;
    if (activeTab === 'appointment') return notif.category === 'appointment';
    if (activeTab === 'family') return notif.category === 'family';
    if (activeTab === 'account') return notif.category === 'profile' || notif.category === 'security';
    if (activeTab === 'waitlist') return notif.category === 'waitlist' || notif.category === 'review';
    return true;
  });

  const appointmentCount = notifications.filter((n) => n.category === 'appointment').length;
  const familyCount = notifications.filter((n) => n.category === 'family').length;
  const accountCount = notifications.filter(
    (n) => n.category === 'profile' || n.category === 'security'
  ).length;
  const waitlistCount = notifications.filter(
    (n) => n.category === 'waitlist' || n.category === 'review'
  ).length;

  const tabs = [
    { id: 'all', label: 'All', count: notifications.length },
    { id: 'unread', label: 'Unread', count: unreadCount },
    { id: 'appointment', label: 'Appointments', count: appointmentCount },
    { id: 'family', label: 'Family', count: familyCount },
    { id: 'waitlist', label: 'Waitlist & reviews', count: waitlistCount },
    { id: 'account', label: 'Profile & security', count: accountCount },
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Header Panel */}
      <div className="hero-enter bg-white rounded-2xl p-6 sm:p-8 border border-neutral-border flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-medium text-neutral-text-primary tracking-[-0.02em]">
              Notifications
            </h1>
            {unreadCount > 0 && (
              <span className="text-xs font-medium text-brand-primary bg-brand-primary-light px-2.5 py-1 rounded-lg tabular-nums">
                {unreadCount} unread
              </span>
            )}
          </div>
          <p className="text-sm text-neutral-text-secondary">
            Updates for appointments, family dependents, waitlist openings, and account activity
          </p>
        </div>

        {/* Global Feed Actions */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllAsRead}
              className="h-9 px-4 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary hover:text-brand-primary inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4 text-brand-primary" strokeWidth={1.5} />
              <span>Mark all read</span>
            </button>
          )}

          {notifications.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="h-9 px-4 rounded-lg border border-neutral-border bg-white hover:border-rose-200 hover:bg-rose-50 text-xs font-medium text-neutral-text-secondary hover:text-rose-700 inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Clear feed</span>
            </button>
          )}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="hero-enter hero-enter-delay-1 flex items-center gap-2 overflow-x-auto pb-1">
        <div className="p-1 rounded-xl bg-white border border-neutral-border inline-flex items-center gap-1 shrink-0">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`h-9 px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors duration-150 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-brand-primary text-white'
                    : 'text-neutral-text-secondary hover:text-neutral-text-primary hover:bg-neutral-bg'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-xs tabular-nums ${
                    active ? 'text-teal-100' : 'text-[#748282]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Notification Feed */}
      {filteredNotifications.length === 0 ? (
        <div className="hero-enter hero-enter-delay-1 bg-white rounded-2xl border border-neutral-border p-12 text-center space-y-4">
          <div className="w-11 h-11 rounded-xl bg-neutral-bg border border-neutral-border flex items-center justify-center mx-auto text-neutral-text-secondary">
            <Inbox className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-neutral-text-primary">
              {activeTab === 'unread' ? 'All caught up' : 'No notifications'}
            </h2>
            <p className="text-sm text-neutral-text-secondary max-w-md mx-auto">
              {activeTab === 'unread'
                ? 'You have read all incoming alerts. New updates appear here automatically.'
                : 'Activity for this category will appear here as you use the portal.'}
            </p>
          </div>
          {activeTab !== 'all' && (
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className="h-9 px-4 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-primary inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
            >
              <span>Show all notifications</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notif) => {
            const meta = getCategoryMeta(notif.category);
            return (
              <div
                key={notif.id}
                className={`bg-white rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-[transform,border-color,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(26,46,46,0.06)] ${
                  !notif.read
                    ? 'border-brand-primary/35 border-l-4 border-l-brand-primary'
                    : 'border-neutral-border hover:border-brand-primary/40'
                }`}
              >
                {/* Left Icon & Body */}
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-neutral-bg border border-neutral-border flex items-center justify-center shrink-0 mt-0.5">
                    <NotificationIcon type={notif.type} category={notif.category} />
                  </div>

                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-md border ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>

                      {!notif.read && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-primary">
                          <span className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                          <span>Unread</span>
                        </span>
                      )}

                      <span className="text-xs text-[#748282] tabular-nums sm:ml-1">
                        {formatTimestamp(notif.timestamp)}
                      </span>
                    </div>

                    <h3 className="text-sm font-semibold text-neutral-text-primary">
                      {notif.title}
                    </h3>
                    <p className="text-xs text-neutral-text-secondary leading-5">
                      {notif.message}
                    </p>
                  </div>
                </div>

                {/* Right Controls */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {notif.link && (
                    <Link
                      to={notif.link}
                      onClick={() => markAsRead?.(notif.id)}
                      className="group h-8 px-3 rounded-lg bg-brand-primary-light hover:bg-teal-100 text-brand-primary text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-150"
                    >
                      <span>{notif.actionLabel || 'View'}</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        strokeWidth={1.5}
                      />
                    </Link>
                  )}

                  {!notif.read && (
                    <button
                      type="button"
                      onClick={() => markAsRead?.(notif.id)}
                      className="h-8 px-2.5 rounded-lg border border-neutral-border bg-white hover:border-brand-primary text-xs font-medium text-neutral-text-secondary hover:text-brand-primary inline-flex items-center gap-1 transition-colors duration-150 cursor-pointer"
                      title="Mark as read"
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span className="hidden md:inline">Read</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteNotification?.(notif.id)}
                    className="h-8 w-8 rounded-lg border border-transparent hover:border-rose-200 hover:bg-rose-50 text-[#748282] hover:text-rose-700 inline-flex items-center justify-center transition-colors duration-150 cursor-pointer"
                    title="Delete notification"
                    aria-label="Delete notification"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirm Clear Feed Modal */}
      {confirmClearOpen && (
        <div className="fixed inset-0 z-50 bg-[#1A2E2E]/40 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="animate-fadeIn bg-white rounded-2xl border border-neutral-border p-6 sm:p-8 max-w-md w-full space-y-5 shadow-[0_20px_48px_rgba(26,46,46,0.16)]">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-semibold text-neutral-text-primary">
                  Clear notification feed
                </h3>
                <p className="text-sm text-neutral-text-secondary leading-5">
                  Remove all {notifications.length} notifications from your inbox? This cannot be
                  undone.
                </p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-neutral-border">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="h-9 px-4 rounded-lg border border-neutral-border bg-white hover:bg-neutral-bg text-sm font-medium text-neutral-text-primary transition-colors duration-150 cursor-pointer"
              >
                Keep notifications
              </button>
              <button
                type="button"
                onClick={() => {
                  clearNotifications?.();
                  setConfirmClearOpen(false);
                }}
                className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                <span>Clear all</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationsPage;
