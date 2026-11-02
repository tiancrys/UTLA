import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useCampusStore, teacherCanAccess } from '../../store/useCampusStore';
import { normalizeBook } from '../../lib/grades';
import { useTranslation } from '../../i18n/useLocale';

export function TeacherReports() {
  const t = useTranslation();
  const user = useAuthStore(s => s.user);
  const { courses, gradebooks, finalReports } = useCampusStore();
  const [cycle, setCycle] = useState('');
  const assigned = courses.filter(c => c.teacherId === user?.id);
  const visible = assigned.filter(c => !cycle || c.cycle === cycle);
  return <div className="space-y-5">
    <header className="panel flex flex-wrap justify-between gap-4"><div><h1 className="font-serif text-2xl font-bold text-utla-navy">{t('Reportes de rendimiento', 'Performance reports')}</h1><p className="text-sm text-slate-500 mt-2">{user?.name} · {t('Resultados calculados desde las actas. Las notas del aula se consultan por separado.', 'Results calculated from gradebooks. Classroom grades are shown separately.')}</p></div><button className="btn-secondary no-print" onClick={() => window.print()}>{t('Imprimir', 'Print')}</button></header>
    <label className="panel block no-print">{t('Ciclo', 'Term')} <select className="border rounded p-2 ml-3" value={cycle} onChange={e => setCycle(e.target.value)}><option value="">{t('Todos', 'All')}</option>{[...new Set(assigned.map(c => c.cycle))].map(c => <option key={c}>{c}</option>)}</select></label>
    {visible.map(c => {
      if (!teacherCanAccess(c, user)) return <section className="panel" key={c.code}><h2 className="font-bold">{c.code} · {c.name}</h2><p className="text-sm mt-2">{t('Acceso docente cerrado. Solicita revisión a Administración.', 'Teacher access closed. Contact Administration.')}</p></section>;
      const book = gradebooks[c.code] ? normalizeBook(gradebooks[c.code]) : undefined;
      const rows = book?.rows ?? [];
      const attendance = rows.flatMap(r => Object.values(r.attendance)).filter(a => a === 'P' || a === 'J' || a === 'A');
      const present = attendance.filter(a => a === 'P' || a === 'J').length;
      return <section className="panel space-y-4" key={c.code}>
        <h2 className="font-serif text-lg font-bold text-utla-navy">{c.code} · {c.name}</h2><p className="text-xs text-slate-500">{c.cycle} · {finalReports[c.code] ? t('Acta finalizada', 'Finalized report') : t('Provisional', 'Provisional')}</p>
        <div className="grid sm:grid-cols-3 gap-3 text-sm"><p>{t('Alumnos en acta', 'Students in gradebook')}: <strong>{rows.length}</strong></p><p>{t('Promedio del acta', 'Gradebook average')}: <strong>{rows.length ? book!.meta.classAverage.toFixed(2) + ' / 100' : '—'}</strong></p><p>{t('Asistencia registrada', 'Recorded attendance')}: <strong>{attendance.length ? Math.round(present / attendance.length * 100) + '%' : '—'}</strong></p></div>
        <p className="text-xs text-slate-500">{t('El promedio incluye notas en cero. La asistencia considera P, J y A; excluye registros pendientes, retiros y oyentes.', 'The average includes zero grades. Attendance uses P, J and A; pending, withdrawn and auditor records are excluded.')}</p>
        <Link className="btn-secondary inline-block" to={`/teacher/grades?class=${encodeURIComponent(c.code)}`}>{t('Ver acta y exportar Excel', 'View gradebook and export Excel')}</Link>
      </section>;
    })}
    {!visible.length && <p className="panel text-sm">{t('No hay cursos asignados en este ciclo.', 'No assigned courses in this term.')}</p>}
  </div>;
}
