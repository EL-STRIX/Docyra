import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Users,
  Star,
  Clock,
  Bell,
  User,
  LogOut,
  Menu,
  X,
  Stethoscope,
  Lock,
  CheckCheck,
  ChevronRight,
} from 'lucide-react';
import useAuth from '../../context/useAuth.js';
import useSocket from '../../context/useSocket.js';
import Logo from '../common/Logo.jsx';
import Footer from './Footer.jsx';
import ToastContainer from '../common/ToastContainer.jsx';
import NotificationIcon from '../common/NotificationIcon.jsx';

export function AuthenticatedLayout() {
  const { user, logout } = useAuth();
  const {
    notifications = [],
    unreadCount = 0,
    markAsRead,
    markAllAsRead,
  } = useSocket() || {};

  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bellDropdownOpen, setBellDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Close dropdown on click outside or Escape
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setBellDropdownOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setBellDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navItems = [
    { name: 'My Appointments', path: '/dashboard', icon: Calendar },
    { name: 'Find Doctors', path: '/doctors', icon: Stethoscope },
    { name: 'Family Dependents', path: '/dependents', icon: Users },
    { name: 'My Reviews', path: '/reviews', icon: Star },
    { name: 'Waitlists', path: '/waitlist', icon: Clock },
    { name: 'Notifications', path: '/notifications', icon: Bell, badge: unreadCount },
    { name: 'Profile & 2FA', path: '/profile', icon: User },
    { name: 'Privacy & Data', path: '/privacy-data', icon: Lock },
  ];

  const recentNotifications = notifications.slice(0, 5);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-neutral-bg">
      {/* Top Authenticated Header */}
      <header className="bg-white border-b border-neutral-border sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Logo to="/" />
            <span className="hidden md:inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-brand-primary-light text-brand-primary border border-teal-100">
              Patient Portal
            </span>
          </div>

          {/* User Profile Summary & Notification Bell */}
          <div className="hidden lg:flex items-center gap-4">
            {/* Notification Bell with Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setBellDropdownOpen(!bellDropdownOpen)}
                className={`relative p-2.5 rounded-lg transition-colors duration-150 cursor-pointer ${
                  bellDropdownOpen
                    ? 'bg-brand-primary-light text-brand-primary'
                    : 'text-neutral-text-secondary hover:text-brand-primary hover:bg-neutral-bg'
                }`}
                title="Notifications"
                aria-label="Toggle notifications dropdown"
                aria-expanded={bellDropdownOpen}
              >
                <Bell className="w-5 h-5" strokeWidth={1.5} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-primary text-white text-[10px] font-semibold tabular-nums flex items-center justify-center border-2 border-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Bell Dropdown Menu */}
              {bellDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-[0_12px_32px_rgba(26,46,46,0.12)] border border-neutral-border overflow-hidden z-50 animate-fadeIn">
                  <div className="px-4 py-3.5 border-b border-neutral-border flex items-center justify-between bg-neutral-bg/70">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-sm text-neutral-text-primary">
                        Notifications
                      </h4>
                      {unreadCount > 0 && (
                        <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-brand-primary-light text-brand-primary tabular-nums">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          markAllAsRead?.();
                        }}
                        className="text-xs font-medium text-brand-primary hover:text-brand-primary-hover flex items-center gap-1 cursor-pointer transition-colors duration-150"
                      >
                        <CheckCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Mark all read</span>
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-neutral-border">
                    {recentNotifications.length === 0 ? (
                      <div className="p-8 text-center text-neutral-text-secondary space-y-1.5">
                        <Bell
                          className="w-6 h-6 mx-auto text-[#748282] mb-1"
                          strokeWidth={1.5}
                        />
                        <p className="text-xs font-semibold text-neutral-text-primary">
                          No notifications yet
                        </p>
                        <p className="text-xs text-[#748282]">
                          Updates on your appointments and profile appear here.
                        </p>
                      </div>
                    ) : (
                      recentNotifications.map((notif) => (
                        <button
                          key={notif.id}
                          type="button"
                          onClick={() => {
                            markAsRead?.(notif.id);
                            if (notif.link) {
                              navigate(notif.link);
                              setBellDropdownOpen(false);
                            }
                          }}
                          className={`w-full text-left p-3.5 flex items-start gap-3 cursor-pointer transition-colors duration-150 hover:bg-neutral-bg ${
                            !notif.read ? 'bg-brand-primary-light/25' : 'bg-white'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-lg bg-neutral-bg border border-neutral-border flex items-center justify-center shrink-0 mt-0.5">
                            <NotificationIcon type={notif.type} category={notif.category} />
                          </div>
                          <div className="flex-1 min-w-0 space-y-0.5">
                            <div className="flex items-center justify-between gap-2">
                              <h5 className="text-xs font-semibold text-neutral-text-primary truncate">
                                {notif.title}
                              </h5>
                              {!notif.read && (
                                <span className="w-2 h-2 rounded-full bg-brand-primary shrink-0" />
                              )}
                            </div>
                            <p className="text-xs text-neutral-text-secondary line-clamp-2 leading-5">
                              {notif.message}
                            </p>
                          </div>
                        </button>
                      ))
                    )}
                  </div>

                  <div className="p-3 bg-neutral-bg/70 border-t border-neutral-border text-center">
                    <Link
                      to="/notifications"
                      onClick={() => setBellDropdownOpen(false)}
                      className="group text-xs font-medium text-brand-primary hover:text-brand-primary-hover inline-flex items-center gap-1 transition-colors duration-150"
                    >
                      <span>View all notifications</span>
                      <ChevronRight
                        className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                        strokeWidth={1.5}
                      />
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <div className="h-6 w-px bg-neutral-border"></div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-brand-primary text-white flex items-center justify-center font-bold text-sm">
                {user?.name?.charAt(0) || 'P'}
              </div>
              <div className="text-left leading-tight">
                <span className="text-xs font-bold text-neutral-text-primary block truncate max-w-[130px]">
                  {user?.name || 'Patient'}
                </span>
                <span className="text-[10px] text-neutral-text-secondary truncate max-w-[130px] block">
                  {user?.email}
                </span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors ml-2"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex items-center gap-2 lg:hidden">
            <Link
              to="/notifications"
              className="relative p-2 text-neutral-text-secondary"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" strokeWidth={1.5} />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-brand-primary text-white text-[10px] font-semibold tabular-nums flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-xl text-neutral-text-secondary hover:text-brand-primary"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Sub-nav horizontal strip for Desktop */}
        <div className="hidden lg:block border-t border-neutral-border bg-white px-4 sm:px-6 lg:px-8">
          <nav className="max-w-7xl mx-auto flex items-center gap-6 h-12 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  className={({ isActive }) =>
                    `text-xs font-bold transition-all py-3 border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
                      isActive
                        ? 'border-brand-primary text-brand-primary'
                        : 'border-transparent text-neutral-text-secondary hover:text-brand-primary'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.name}</span>
                  {item.badge > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 rounded-md text-[11px] font-semibold bg-brand-primary-light text-brand-primary tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Mobile Dropdown Nav */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-neutral-border bg-white p-4 space-y-2 animate-fadeIn">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.name}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-between ${
                      isActive
                        ? 'bg-brand-primary-light text-brand-primary'
                        : 'text-neutral-text-secondary hover:bg-neutral-bg'
                    }`
                  }
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </div>
                  {item.badge > 0 && (
                    <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-brand-primary-light text-brand-primary tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}

            <div className="pt-3 border-t border-neutral-border">
              <button
                onClick={handleLogout}
                className="w-full px-3 py-2.5 rounded-xl text-sm font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Authenticated Page Body */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Floating Real-Time Toast Container */}
      <ToastContainer />

      <Footer />
    </div>
  );
}

export default AuthenticatedLayout;
