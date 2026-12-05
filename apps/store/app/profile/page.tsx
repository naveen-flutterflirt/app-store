'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { API_URL } from '../config';
import { StoreHeader } from '../components/StoreHeader';

interface InstalledApp {
  installation_id: string;
  app_id: string;
  slug: string;
  app_name: string;
  tagline: string;
  category: string;
  runtime: string;
  package_id: string;
  current_version: string;
  status: string;
  installed_at: string;
  plan_name: string | null;
  price_month: string | null;
  provider: string | null;
  provider_sub_id: string | null;
  current_period_end: string | null;
}

interface TransactionItem {
  id: string;
  status: string;
  provider: string;
  provider_sub_id: string;
  current_period_end: string;
  created_at: string;
  app_name: string;
  app_slug: string;
  category: string;
  plan_name: string | null;
  price_month: string | null;
}

interface ProfileData {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    created_at?: string;
  };
  tenant: {
    id: string;
    name: string;
    businessType: string;
    createdAt?: string;
  };
  devices: Array<{
    id: string;
    name: string;
    type: string;
    serial_number: string;
    is_online: boolean;
  }>;
  installedApps: InstalledApp[];
  transactions: TransactionItem[];
  summary: {
    activeAppsCount: number;
    monthlySpend: number;
    onlineDevicesCount: number;
  };
}

export default function OwnerProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBusinessName, setEditBusinessName] = useState('');
  const [editBusinessType, setEditBusinessType] = useState('retail');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [uninstallingId, setUninstallingId] = useState<string | null>(null);

  const loadProfile = async () => {
    if (typeof window === 'undefined') return;
    const token = localStorage.getItem('bizbox_token');
    const tenantStr = localStorage.getItem('bizbox_tenant');
    if (!token) {
      router.replace('/login?redirect=/profile');
      return;
    }

    let tenantId = '';
    if (tenantStr) {
      try {
        tenantId = JSON.parse(tenantStr)?.id || '';
      } catch {}
    }

    setLoading(true);
    try {
      const qs = tenantId ? `?tenantId=${encodeURIComponent(tenantId)}` : '';
      const res = await fetch(`${API_URL}/owner/profile${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.status === 401) {
        router.replace('/login?redirect=/profile');
        return;
      }
      if (!res.ok) throw new Error(data.message || 'Failed to load profile');
      setProfile(data);
      setEditName(data.user?.name || '');
      setEditBusinessName(data.tenant?.name || '');
      setEditBusinessType(data.tenant?.businessType || 'retail');
    } catch (err: any) {
      setError(err.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setFeedback(null);
    const token = localStorage.getItem('bizbox_token');
    try {
      const res = await fetch(`${API_URL}/owner/profile`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tenantId: profile.tenant.id,
          name: editName.trim(),
          businessName: editBusinessName.trim(),
          businessType: editBusinessType,
        }),
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.message || 'Failed to update profile');
      setProfile(updated);
      localStorage.setItem('bizbox_user', JSON.stringify(updated.user));
      localStorage.setItem(
        'bizbox_tenant',
        JSON.stringify({
          id: updated.tenant.id,
          name: updated.tenant.name,
          businessType: updated.tenant.businessType,
        })
      );
      window.dispatchEvent(new Event('bizbox-auth-updated'));
      setEditing(false);
      setFeedback('Profile updated successfully.');
    } catch (err: any) {
      setError(err.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleUninstall = async (installationId: string, appName: string) => {
    setUninstallingId(installationId);
    try {
      const res = await fetch(`${API_URL}/installations/${installationId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setFeedback(`${appName} has been uninstalled from your account.`);
        await loadProfile();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUninstallingId(null);
    }
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#fdf2f8', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
        <StoreHeader activeTab="profile" />
        <div style={{ maxWidth: '1120px', margin: '0 auto', padding: '2.5rem 1.5rem', color: '#64748b', fontSize: '0.95rem' }}>
          Loading your business owner profile...
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#fdf2f8', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
        <StoreHeader activeTab="profile" />
        <div style={{ maxWidth: '600px', margin: '3rem auto', backgroundColor: '#ffffff', borderRadius: '16px', padding: '2rem', border: '1px solid #fecaca', textAlign: 'center' }}>
          <h2 style={{ margin: '0 0 0.5rem 0', color: '#b91c1c' }}>Could not load profile</h2>
          <p style={{ color: '#64748b', marginBottom: '1.25rem' }}>{error}</p>
          <Link href="/" style={{ color: '#ec4899', fontWeight: 700, textDecoration: 'none' }}>← Back to App Store</Link>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  const initial = (profile.tenant.name || profile.user.name || 'B').charAt(0).toUpperCase();

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#fdf2f8', color: '#0f172a', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
      <StoreHeader activeTab="profile" />

      <main style={{ maxWidth: '1120px', margin: '0 auto', padding: '2rem 1.5rem 4rem' }}>
        {feedback && (
          <div style={{
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            color: '#166534',
            padding: '0.85rem 1.15rem',
            borderRadius: '12px',
            fontSize: '0.85rem',
            fontWeight: 600,
            marginBottom: '1.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span>✓ {feedback}</span>
            <button onClick={() => setFeedback(null)} style={{ background: 'none', border: 'none', color: '#166534', cursor: 'pointer', fontWeight: 700 }}>✕</button>
          </div>
        )}

        {/* Owner & Business Profile Banner */}
        <section style={{
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          border: '1px solid #fbcfe8',
          padding: '1.75rem 2rem',
          marginBottom: '1.5rem',
          boxShadow: '0 10px 25px -12px rgba(236, 72, 153, 0.12)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1.25rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{
              width: '68px',
              height: '68px',
              borderRadius: '18px',
              background: 'linear-gradient(135deg, #ec4899 0%, #db2777 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.75rem',
              fontWeight: 900,
              boxShadow: '0 6px 16px rgba(236, 72, 153, 0.3)'
            }}>
              {initial}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800, color: '#0f172a' }}>
                  {profile.tenant.name}
                </h1>
                <span style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  backgroundColor: '#fdf2f8',
                  color: '#db2777',
                  border: '1px solid #fbcfe8',
                  padding: '2px 8px',
                  borderRadius: '999px'
                }}>
                  {profile.tenant.businessType}
                </span>
              </div>
              <div style={{ fontSize: '0.86rem', color: '#475569', marginTop: '0.3rem' }}>
                Owner: <strong style={{ color: '#0f172a' }}>{profile.user.name}</strong> • {profile.user.email}
              </div>
              <div style={{ fontSize: '0.76rem', color: '#64748b', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                <span style={{ color: '#15803d', fontWeight: 700 }}>✓ Verified Business Account</span>
                {profile.devices?.[0]?.serial_number && (
                  <>
                    <span>•</span>
                    <span>Edge Box: <code>{profile.devices[0].serial_number}</code></span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setEditing(!editing)}
              style={{
                padding: '0.55rem 1.1rem',
                borderRadius: '10px',
                border: '1px solid #fbcfe8',
                backgroundColor: '#fdf2f8',
                color: '#db2777',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {editing ? 'Cancel Edit' : '✎ Edit Profile'}
            </button>
            <Link
              href="/"
              style={{
                padding: '0.55rem 1.15rem',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: '#ec4899',
                color: '#ffffff',
                fontSize: '0.82rem',
                fontWeight: 700,
                textDecoration: 'none',
                boxShadow: '0 2px 10px rgba(236, 72, 153, 0.28)'
              }}
            >
              + Buy New Apps
            </Link>
          </div>
        </section>

        {/* Inline Edit Profile Form */}
        {editing && (
          <section style={{
            backgroundColor: '#ffffff',
            borderRadius: '16px',
            border: '1px solid #fbcfe8',
            padding: '1.5rem',
            marginBottom: '1.5rem'
          }}>
            <h3 style={{ margin: '0 0 1rem 0', fontSize: '1rem', fontWeight: 800 }}>Update Business & Owner Details</h3>
            <form onSubmit={handleSaveProfile} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', alignItems: 'end' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.35rem' }}>Owner Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={e => setEditName(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.35rem' }}>Business Name</label>
                <input
                  type="text"
                  required
                  value={editBusinessName}
                  onChange={e => setEditBusinessName(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.35rem' }}>Business Type</label>
                <select
                  value={editBusinessType}
                  onChange={e => setEditBusinessType(e.target.value)}
                  style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#fff', boxSizing: 'border-box' }}
                >
                  <option value="retail">Retail / Store</option>
                  <option value="restaurant">Restaurant / Cafe</option>
                  <option value="erp">Wholesale / ERP</option>
                  <option value="pharmacy">Pharmacy / Medical</option>
                  <option value="salon">Salon & Spa</option>
                  <option value="other">Other Business</option>
                </select>
              </div>
              <div>
                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    width: '100%',
                    padding: '0.7rem 1rem',
                    borderRadius: '8px',
                    border: 'none',
                    backgroundColor: '#15803d',
                    color: '#ffffff',
                    fontWeight: 700,
                    cursor: 'pointer'
                  }}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* KPI Cards */}
        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.25rem', border: '1px solid #fbcfe8' }}>
            <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>Apps in Your Account</div>
            <div style={{ fontSize: '1.85rem', fontWeight: 900, color: '#0f172a', marginTop: '0.25rem' }}>{profile.summary.activeAppsCount}</div>
            <div style={{ fontSize: '0.72rem', color: '#16a34a', fontWeight: 600, marginTop: '0.2rem' }}>Active & licensed</div>
          </div>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.25rem', border: '1px solid #fbcfe8' }}>
            <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>Monthly App Spend</div>
            <div style={{ fontSize: '1.85rem', fontWeight: 900, color: '#ec4899', marginTop: '0.25rem' }}>₹{profile.summary.monthlySpend.toLocaleString()}</div>
            <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.2rem' }}>Billed via Razorpay</div>
          </div>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.25rem', border: '1px solid #fbcfe8' }}>
            <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>Edge Hardware Nodes</div>
            <div style={{ fontSize: '1.85rem', fontWeight: 900, color: '#0f172a', marginTop: '0.25rem' }}>{profile.devices.length}</div>
            <div style={{ fontSize: '0.72rem', color: '#0284c7', fontWeight: 600, marginTop: '0.2rem' }}>{profile.summary.onlineDevicesCount} Online</div>
          </div>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '1.25rem', border: '1px solid #fbcfe8' }}>
            <div style={{ fontSize: '0.76rem', color: '#64748b', fontWeight: 600 }}>Razorpay Transactions</div>
            <div style={{ fontSize: '1.85rem', fontWeight: 900, color: '#0f172a', marginTop: '0.25rem' }}>{profile.transactions.length}</div>
            <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: '0.2rem' }}>Verified receipts</div>
          </div>
        </section>

        {/* Installed & Purchased Apps */}
        <section style={{ backgroundColor: '#ffffff', borderRadius: '20px', border: '1px solid #fbcfe8', padding: '1.5rem', marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800 }}>My Purchased & Installed Apps</h2>
              <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>
                Apps added to {profile.tenant.name} via BizBox Store & Razorpay
              </p>
            </div>
            <Link href="/" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#ec4899', textDecoration: 'none' }}>
              Explore More Apps →
            </Link>
          </div>

          {profile.installedApps.length === 0 ? (
            <div style={{ padding: '2.5rem 1rem', textAlign: 'center', backgroundColor: '#fdf2f8', borderRadius: '14px', border: '1px dashed #f9a8d4' }}>
              <div style={{ fontSize: '1.6rem', marginBottom: '0.5rem' }}>🛒</div>
              <div style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                No apps purchased yet
              </div>
              <p style={{ fontSize: '0.82rem', color: '#64748b', margin: '0 0 1rem 0' }}>
                Browse ERP, POS, Inventory & GST apps and buy them securely via Razorpay to add them to your account.
              </p>
              <Link
                href="/"
                style={{
                  display: 'inline-block',
                  padding: '0.6rem 1.2rem',
                  borderRadius: '10px',
                  backgroundColor: '#ec4899',
                  color: '#ffffff',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  textDecoration: 'none'
                }}
              >
                Browse App Store →
              </Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: '1rem' }}>
              {profile.installedApps.map(item => (
                <div
                  key={item.installation_id}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '14px',
                    padding: '1.15rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '0.9rem',
                    backgroundColor: '#ffffff'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <div>
                        <span style={{
                          fontSize: '0.66rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          backgroundColor: '#fdf2f8',
                          color: '#db2777',
                          padding: '2px 7px',
                          borderRadius: '5px'
                        }}>
                          {item.category}
                        </span>
                        <h3 style={{ margin: '0.4rem 0 0.2rem 0', fontSize: '1rem', fontWeight: 800 }}>
                          {item.app_name}
                        </h3>
                      </div>
                      <span style={{
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        backgroundColor: '#dcfce7',
                        color: '#15803d',
                        padding: '3px 8px',
                        borderRadius: '999px'
                      }}>
                        ✓ Active
                      </span>
                    </div>
                    <p style={{ margin: '0.25rem 0 0.7rem 0', fontSize: '0.78rem', color: '#64748b', lineHeight: 1.4 }}>
                      {item.tagline}
                    </p>
                    <div style={{ fontSize: '0.74rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <div>Plan: <strong>{item.plan_name || 'Standard'}</strong> ({Number(item.price_month || 0) === 0 ? 'Free' : `₹${Number(item.price_month).toFixed(0)}/mo`})</div>
                      <div>Version: <code>v{item.current_version}</code> • Runtime: {item.runtime}</div>
                      {item.provider_sub_id && (
                        <div>Razorpay Ref: <code>{item.provider_sub_id}</code></div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: '0.75rem' }}>
                    <Link href={`/apps/${item.slug}`} style={{ fontSize: '0.78rem', fontWeight: 700, color: '#ec4899', textDecoration: 'none' }}>
                      View Details →
                    </Link>
                    <button
                      type="button"
                      disabled={uninstallingId === item.installation_id}
                      onClick={() => handleUninstall(item.installation_id, item.app_name)}
                      style={{
                        padding: '0.35rem 0.7rem',
                        borderRadius: '6px',
                        border: '1px solid #fecaca',
                        backgroundColor: '#fef2f2',
                        color: '#b91c1c',
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {uninstallingId === item.installation_id ? 'Removing...' : 'Uninstall'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Bottom 2-Column Grid: Razorpay Billing History + Connected Edge Devices */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {/* Razorpay Transactions */}
          <section style={{ backgroundColor: '#ffffff', borderRadius: '20px', border: '1px solid #fbcfe8', padding: '1.5rem' }}>
            <h2 style={{ margin: '0 0 1rem 0', fontSize: '1.05rem', fontWeight: 800 }}>Razorpay Payment History</h2>
            {profile.transactions.length === 0 ? (
              <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0 }}>No billing transactions yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {profile.transactions.map(tx => (
                  <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '10px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>{tx.app_name}</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                        {tx.plan_name || 'Standard'} • Ref: <code>{tx.provider_sub_id}</code>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#15803d' }}>
                        {Number(tx.price_month || 0) === 0 ? 'Free' : `₹${Number(tx.price_month).toFixed(0)}`}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: '#64748b', textTransform: 'capitalize' }}>{tx.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Edge Devices */}
          <section style={{ backgroundColor: '#ffffff', borderRadius: '20px', border: '1px solid #fbcfe8', padding: '1.5rem' }}>
            <h2 style={{ margin: '0 0 1rem 0', fontSize: '1.05rem', fontWeight: 800 }}>Connected BizBox Hardware</h2>
            {profile.devices.length === 0 ? (
              <p style={{ fontSize: '0.82rem', color: '#64748b', margin: 0 }}>No edge boxes registered yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {profile.devices.map(dev => (
                  <div key={dev.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '10px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>{dev.name}</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                        Serial: <code>{dev.serial_number}</code> • {dev.type}
                      </div>
                    </div>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: '999px',
                      backgroundColor: dev.is_online ? '#dcfce7' : '#f1f5f9',
                      color: dev.is_online ? '#15803d' : '#64748b'
                    }}>
                      {dev.is_online ? '● Online' : '○ Offline'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
