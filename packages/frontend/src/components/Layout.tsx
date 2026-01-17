import { Link, useLocation } from 'react-router-dom';
import { ReactNode } from 'react';
import { LinkIcon, ChartBarIcon, ListIcon, PlusIcon } from './Icons';

interface LayoutProps {
  children: ReactNode;
}

function Layout({ children }: LayoutProps) {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: ChartBarIcon },
    { path: '/urls', label: 'All URLs', icon: ListIcon },
    { path: '/create', label: 'Create', icon: PlusIcon },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header
        style={{
          background: 'var(--bg-secondary)',
          borderBottom: '1px solid var(--border-primary)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '64px',
          }}
        >
          {/* Logo */}
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              color: 'var(--text-primary)',
              textDecoration: 'none',
            }}
          >
            <div
              style={{
                width: '38px',
                height: '38px',
                background: 'linear-gradient(135deg, var(--primary-500) 0%, var(--primary-600) 100%)',
                borderRadius: 'var(--radius)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                boxShadow: 'var(--shadow-glow)',
              }}
            >
              <LinkIcon style={{ width: '20px', height: '20px' }} />
            </div>
            <span style={{ fontWeight: 600, fontSize: '18px', letterSpacing: '-0.02em' }}>
              LinkShort
            </span>
          </Link>

          {/* Navigation */}
          <nav style={{ display: 'flex', gap: '4px' }}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 16px',
                    borderRadius: 'var(--radius)',
                    fontSize: '14px',
                    fontWeight: 500,
                    color: isActive ? 'var(--primary-400)' : 'var(--text-secondary)',
                    background: isActive ? 'rgba(99, 102, 241, 0.1)' : 'transparent',
                    textDecoration: 'none',
                    transition: 'all var(--transition)',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'var(--bg-tertiary)';
                      e.currentTarget.style.color = 'var(--text-primary)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = 'var(--text-secondary)';
                    }
                  }}
                >
                  <Icon style={{ width: '18px', height: '18px' }} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right side placeholder */}
          <div style={{ width: '120px' }} />
        </div>
      </header>

      {/* Main content */}
      <main style={{ flex: 1, paddingTop: '32px', paddingBottom: '48px' }}>
        <div className="container">{children}</div>
      </main>

      {/* Footer */}
      <footer
        style={{
          borderTop: '1px solid var(--border-primary)',
          padding: '20px 0',
          background: 'var(--bg-secondary)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '13px',
            color: 'var(--text-muted)',
          }}
        >
          <span>Pumble URL Shortener</span>
          <span>Built with Pumble SDK</span>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
