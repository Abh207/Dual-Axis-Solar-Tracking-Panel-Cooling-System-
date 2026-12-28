import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogOut, Menu, Settings, User, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { Logo } from '../common/Logo';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/features', label: 'Features' },
  { to: '/devices', label: 'Devices' },
  { to: '/components', label: 'Components' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function AppHeader() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    try {
      await signOut();
      navigate('/');
    } catch {
      // handled gracefully
    }
  };

  const displayName =
    profile?.full_name || user?.user_metadata?.full_name || user?.email || 'Account';

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-200 ${
        scrolled
          ? 'border-solar-border bg-solar-bg/92 backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.35)]'
          : 'border-solar-border/75 bg-solar-bg/80 backdrop-blur-md'
      }`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-all duration-200 sm:px-6 lg:px-8 ${
          scrolled ? 'h-14' : 'h-[68px]'
        }`}
      >
        <div className="shrink-0">
          <Logo size={scrolled ? 'sm' : 'md'} />
        </div>

        {/* Center desktop navigation */}
        <nav
          className="hidden items-center gap-0.5 lg:flex xl:gap-1.5"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `group relative rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 ${
                  isActive
                    ? 'text-solar-green'
                    : 'text-solar-muted hover:bg-solar-elevated/80 hover:text-solar-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0.5 left-3 right-3 h-[2px] rounded-full bg-solar-green transition-all duration-200 ${
                      isActive
                        ? 'opacity-100 scale-x-100'
                        : 'opacity-0 scale-x-0 group-hover:opacity-60 group-hover:scale-x-75'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          {user ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                aria-expanded={menuOpen}
                className="inline-flex items-center gap-2 rounded-lg border border-solar-border bg-solar-card px-3 py-1.5 text-sm font-medium text-solar-white transition hover:border-solar-green/50"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-solar-green/15 text-xs font-bold text-solar-green">
                  {displayName.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[120px] truncate">{displayName}</span>
                <ChevronDown className="h-3.5 w-3.5 text-solar-muted" aria-hidden="true" />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.14 }}
                    className="absolute right-0 mt-2 w-52 rounded-xl border border-solar-border bg-solar-elevated p-1.5 shadow-card"
                  >
                    <Link
                      to="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-solar-white hover:bg-solar-card hover:text-solar-green"
                    >
                      <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> Dashboard
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-solar-white hover:bg-solar-card hover:text-solar-green"
                    >
                      <User className="h-4 w-4" aria-hidden="true" /> Profile
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-solar-white hover:bg-solar-card hover:text-solar-green"
                    >
                      <Settings className="h-4 w-4" aria-hidden="true" /> Settings
                    </Link>
                    <hr className="my-1 border-solar-border" />
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-solar-red hover:bg-solar-red/10"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link
                to="/signin"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-solar-muted transition-colors hover:bg-solar-elevated/80 hover:text-solar-white"
              >
                Sign In
              </Link>
              <Link to="/signup" className="btn-primary px-4 py-2 text-sm">
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-solar-border bg-solar-card text-solar-white transition hover:border-solar-green/50 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-solar-border bg-solar-bgSecondary lg:hidden"
          >
            <nav className="flex flex-col gap-1 px-4 py-4" aria-label="Mobile navigation">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                      isActive
                        ? 'border-l-2 border-solar-green bg-solar-green/10 text-solar-green'
                        : 'text-solar-muted hover:bg-solar-elevated hover:text-solar-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <hr className="my-2 border-solar-border" />
              {user ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-solar-white hover:bg-solar-elevated"
                  >
                    Profile
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-solar-white hover:bg-solar-elevated"
                  >
                    Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-solar-red hover:bg-solar-red/10"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="mt-1 grid grid-cols-2 gap-2.5">
                  <Link
                    to="/signin"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary justify-center"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary justify-center"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
