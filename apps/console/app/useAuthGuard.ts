'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export function useAuthGuard(requiredRole: 'admin' | 'developer' | 'owner') {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get('token');
    if (urlToken) {
      try {
        const parts = urlToken.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
          localStorage.setItem('bizbox_token', urlToken);
          localStorage.setItem('bizbox_user', JSON.stringify({
            id: payload.sub,
            email: payload.email,
            name: payload.name,
            role: payload.role,
          }));
          if (payload.tenant_id) {
            localStorage.setItem('bizbox_tenant', JSON.stringify({
              id: payload.tenant_id,
              name: payload.company_name || 'My Business',
              businessType: 'retail',
            }));
          }
          window.history.replaceState({}, '', window.location.pathname);
          setAuthorized(true);
          setChecking(false);
          return;
        }
      } catch {}
    }

    const token = localStorage.getItem('bizbox_token');
    const userStr = localStorage.getItem('bizbox_user');

    if (!token || !userStr) {
      router.replace('/login');
      return;
    }

    try {
      const user = JSON.parse(userStr);
      if (requiredRole === 'owner' && user.role !== 'owner' && user.role !== 'admin') {
        router.replace('/login?error=owner_required');
        return;
      }
      if (requiredRole === 'admin' && user.role !== 'admin') {
        router.replace('/login?error=admin_required');
        return;
      }
      if (requiredRole === 'developer' && user.role !== 'developer' && user.role !== 'admin') {
        router.replace('/login?error=developer_required');
        return;
      }
      setAuthorized(true);
    } catch (e) {
      localStorage.removeItem('bizbox_token');
      localStorage.removeItem('bizbox_user');
      localStorage.removeItem('bizbox_tenant');
      router.replace('/login');
    } finally {
      setChecking(false);
    }
  }, [router, requiredRole]);

  return { authorized, checking };
}

