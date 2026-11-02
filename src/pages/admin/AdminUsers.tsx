import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useCampusStore } from '../../store/useCampusStore';
import { DEMO_ACCOUNTS, readAccounts } from '../../lib/demoAccounts';
import type { UserRole } from '../../types/user';
import { useTranslation } from '../../i18n/useLocale';

export function AdminUsers() {
  const t = useTranslation();
  const requests = useCampusStore(s => s.requests);
  const { pathname } = useLocation();
  const [filterRole, setFilterRole] = useState<UserRole | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const routeRole = pathname.endsWith('/students') ? 'STUDENT' : pathname.endsWith('/teachers') ? 'TEACHER' : null;
  const users = [...new Map([...DEMO_ACCOUNTS, ...readAccounts().map(a => a.user), ...requests.map(r => r.user)].map(u => [u.id, u])).values()];
  const filtered = users.filter(u => (!routeRole || u.role === routeRole) && (filterRole === 'ALL' || u.role === filterRole) && `${u.name} ${u.email}`.toLowerCase().includes(search.trim().toLowerCase()));
  return <div className="space-y-5">
    <header className="panel"><h1 className="font-serif text-2xl font-bold text-utla-navy">{t('Usuarios registrados', 'Registered users')}</h1><p className="text-sm text-slate-500 mt-2">{t('Cuentas de demostración y perfiles creados en este navegador. La edición administrativa de perfiles está pendiente.', 'Demo accounts and profiles created in this browser. Administrative profile editing is pending.')}</p></header>
    <section className="panel space-y-4">
      <label className="block text-sm">{t('Buscar por nombre o correo', 'Search by name or email')}<input className="border rounded-lg p-2 w-full mt-2" value={search} onChange={e => setSearch(e.target.value)} /></label>
      {!routeRole && <label className="block text-sm">{t('Perfil', 'Role')} <select className="border rounded-lg p-2" value={filterRole} onChange={e => setFilterRole(e.target.value as UserRole | 'ALL')}><option value="ALL">{t('Todos', 'All')}</option><option value="STUDENT">{t('Estudiantes', 'Students')}</option><option value="TEACHER">{t('Docentes', 'Teachers')}</option><option value="ADMIN">{t('Administración', 'Administration')}</option></select></label>}
      <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50"><tr>{[t('Código', 'Code'), t('Usuario', 'User'), t('Perfil', 'Role'), t('Programa / Área', 'Program / Area'), t('Estado', 'Status')].map(label => <th className="p-3" key={label}>{label}</th>)}</tr></thead><tbody>{filtered.map(u => <tr key={u.id} className="border-t"><td className="p-3 font-mono">{u.studentId || '—'}</td><td className="p-3"><p className="font-bold">{u.name}</p><p className="text-xs text-slate-500">{u.email}</p></td><td className="p-3">{u.role}</td><td className="p-3">{u.program || '—'}</td><td className="p-3">{u.status}</td></tr>)}{!filtered.length && <tr><td colSpan={5} className="p-4 text-slate-500">{t('No hay usuarios que coincidan.', 'No matching users.')}</td></tr>}</tbody></table></div>
    </section>
  </div>;
}
