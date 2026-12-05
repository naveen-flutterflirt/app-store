'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { CONSOLE_URL, getConsoleUrl } from '../config';

interface StoredUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface StoredTenant {
  id: string;
  name: string;
  businessType?: string;
}

export function StoreHeader({ activeTab = 'store' }: { activeTab?: 'store' | 'profile' | 'apps' }) {
  const [user, setUser] = useState<StoredUser | null>(null);
  const [tenant, setTenant] = useState<StoredTenant | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [consoleUrl, setConsoleUrl] = useState<string>(CONSOLE_URL);
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    setConsoleUrl(getConsoleUrl());
    const syncAuth = () => {
      if (typeof window !== 'undefined') {
        const storedToken = localStorage.getItem('bizbox_token');
        const userStr = localStorage.getItem('bizbox_user');
        const tenantStr = localStorage.getItem('bizbox_tenant');
        setToken(storedToken);
        if (storedToken && userStr) {
          try { setUser(JSON.parse(userStr)); } catch {}
        } else {
          setUser(null);
        }
        if (storedToken && tenantStr) {
          try { setTenant(JSON.parse(tenantStr)); } catch {}
        } else {
          setTenant(null);
        }
      }
    };
    syncAuth();
    window.addEventListener('bizbox-auth-updated', syncAuth);
    return () => window.removeEventListener('bizbox-auth-updated', syncAuth);
  }, []);

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('bizbox_token');
      localStorage.removeItem('bizbox_user');
      localStorage.removeItem('bizbox_tenant');
      window.location.href = '/';
    }
  };

  const initial = (tenant?.name || user?.name || 'B').charAt(0).toUpperCase();

  return (
    <>
      <style>{`
        .store-nav-desktop {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }
        .store-nav-mobile-toggle {
          display: none;
        }
        @media (max-width: 820px) {
          .store-nav-desktop {
            display: none !important;
          }
          .store-nav-mobile-toggle {
            display: flex !important;
          }
        }
      `}</style>
      <header style={{
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #fbcfe8',
        padding: '0 1.5rem',
        height: '60px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', textDecoration: 'none' }}>
            <span style={{ fontSize: '1.2rem', fontWeight: 900, color: '#0f172a', letterSpacing: '-0.02em' }}>BizBox</span>
            <span style={{
              fontSize: '0.68rem',
              fontWeight: 800,
              color: '#ec4899',
              backgroundColor: '#fdf2f8',
              border: '1px solid #fbcfe8',
              padding: '2px 7px',
              borderRadius: '6px'
            }}>Apps</span>
          </Link>

          <nav className="store-nav-desktop">
            <Link
              href="/"
              style={{
                padding: '0.4rem 0.75rem',
                borderRadius: '8px',
                backgroundColor: activeTab === 'store' ? '#fdf2f8' : 'transparent',
                color: activeTab === 'store' ? '#db2777' : '#64748b',
                fontWeight: activeTab === 'store' ? 700 : 600,
                fontSize: '0.82rem',
                textDecoration: 'none'
              }}
            >
              App Store
            </Link>
            {mounted && user && (
              <Link
                href="/profile"
                style={{
                  padding: '0.4rem 0.75rem',
                  borderRadius: '8px',
                  backgroundColor: activeTab === 'profile' ? '#fdf2f8' : 'transparent',
                  color: activeTab === 'profile' ? '#db2777' : '#64748b',
                  fontWeight: activeTab === 'profile' ? 700 : 600,
                  fontSize: '0.82rem',
                  textDecoration: 'none'
                }}
              >
                My Account & Apps
              </Link>
            )}
            <a
              href={token ? `${consoleUrl}/apps?token=${encodeURIComponent(token)}` : `${consoleUrl}/apps`}
              style={{
                padding: '0.4rem 0.75rem',
                borderRadius: '8px',
                color: '#64748b',
                fontWeight: 600,
                fontSize: '0.82rem',
                textDecoration: 'none'
              }}
            >
              Edge Console ↗
            </a>
          </nav>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          {mounted && user ? (
            <>
              <Link
                href="/profile"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.32rem 0.75rem',
                  backgroundColor: '#fdf2f8',
                  border: '1px solid #fbcfe8',
                  borderRadius: '10px',
                  textDecoration: 'none'
                }}
              >
                <div style={{
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  backgroundColor: '#ec4899',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.72rem',
                  fontWeight: 800
                }}>
                  {initial}
                </div>
                <div style={{ textAlign: 'left', lineHeight: 1.15 }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0f172a' }}>
                    {tenant?.name || user.name}
                  </div>
                  <div style={{ fontSize: '0.64rem', color: '#db2777', fontWeight: 600 }}>
                    {user.name} • Profile
                  </div>
                </div>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="store-nav-desktop"
                style={{
                  padding: '0.42rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  backgroundColor: '#ffffff',
                  color: '#64748b',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Sign Out
              </button>
            </>
          ) : (
            <div className="store-nav-desktop" style={{ gap: '0.5rem' }}>
              <Link
                href="/login"
                style={{
                  padding: '0.45rem 0.9rem',
                  borderRadius: '8px',
                  border: '1px solid #fbcfe8',
                  backgroundColor: '#ffffff',
                  color: '#0f172a',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  textDecoration: 'none'
                }}
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                style={{
                  padding: '0.45rem 0.95rem',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#ec4899',
                  color: '#ffffff',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                  boxShadow: '0 2px 8px rgba(236, 72, 153, 0.28)'
                }}
              >
                Owner Sign Up →
              </Link>
            </div>
          )}

          <button
            type="button"
            className="store-nav-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              padding: '0.35rem 0.65rem',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
              fontSize: '0.85rem',
              color: '#0f172a',
              cursor: 'pointer',
              fontWeight: 700
            }}
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div style={{
          backgroundColor: '#ffffff',
          borderBottom: '2px solid #fbcfe8',
          padding: '1rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.6rem',
          zIndex: 99
        }}>
          <Link href="/" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.45rem', color: '#0f172a', fontWeight: 700, textDecoration: 'none', borderBottom: '1px solid #f1f5f9' }}>
            App Store
          </Link>
          {mounted && user ? (
            <>
              <Link href="/profile" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.45rem', color: '#db2777', fontWeight: 700, textDecoration: 'none', borderBottom: '1px solid #f1f5f9' }}>
                My Profile & Purchased Apps
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                style={{ padding: '0.45rem', textAlign: 'left', background: 'none', border: 'none', color: '#64748b', fontWeight: 600, cursor: 'pointer' }}
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.45rem', color: '#0f172a', fontWeight: 700, textDecoration: 'none', borderBottom: '1px solid #f1f5f9' }}>
                Business Owner Sign In
              </Link>
              <Link href="/signup" onClick={() => setMobileMenuOpen(false)} style={{ padding: '0.45rem', color: '#ec4899', fontWeight: 700, textDecoration: 'none' }}>
                Create Business Account →
              </Link>
            </>
          )}
        </div>
      )}
    </>
  );
}
