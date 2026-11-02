import { studentAssignments } from '../../lib/campusViews';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useCampusStore } from '../../store/useCampusStore';
import { useTranslation } from '../../i18n/useLocale';

export function StudentAssignments() {
  const t = useTranslation();
  const user = useAuthStore(s => s.user);
  const { evaluations, entries, enrollments, courses, finalReports } = useCampusStore();
  const [filter, setFilter] = useState('ALL');
  const assignments = studentAssignments(user, evaluations, entries, enrollments);
  return <div className="space-y-5">
    <header className="panel"><h1 className="font-serif text-2xl font-bold text-utla-navy">{t('Tareas y evaluaciones', 'Assignments and evaluations')}</h1><p className="text-sm text-slate-500 mt-2">{t('Consulta tus actividades y realiza las entregas en el aula de cada curso.', 'Review your activities and submit them in each course classroom.')}</p></header>
    <div className="flex flex-wrap gap-2" aria-label={t('Estado de las tareas', 'Assignment status')}>
      {([['ALL', t('Todas', 'All')], ['PENDING', t('Pendientes', 'Pending')], ['SUBMITTED', t('Entregadas', 'Submitted')], ['GRADED', t('Calificadas', 'Graded')]]).map(([value, label]) => <button key={value} aria-pressed={filter === value} onClick={() => setFilter(value)} className={filter === value ? 'btn-primary' : 'btn-secondary'}>{label} ({assignments.filter(a => value === 'ALL' || a.status === value).length})</button>)}
    </div>
    {assignments.filter(a => filter === 'ALL' || a.status === filter).map(({ evaluation: e, entry, status }) => <section key={e.id} className="panel space-y-3">
      <p className="text-xs text-slate-500">{e.courseCode} · {courses.find(c => c.code === e.courseCode)?.name} · {e.week ? t('Semana', 'Week') + ' ' + e.week : t('Actividades finales', 'Final activities')}</p>
      <h2 className="font-serif text-lg font-bold text-utla-navy">{e.title}</h2><p className="text-sm">{e.instructions}</p>
      <p className="text-sm">{status === 'GRADED' ? `${t('Calificada', 'Graded')}: ${entry?.score} / ${e.maxPoints}` : status === 'SUBMITTED' ? t('Entregada, pendiente de calificar', 'Submitted, awaiting grading') : t('Pendiente de entrega', 'Pending submission')}</p>
      {entry?.fileData && <a className="text-sm underline" href={entry.fileData} download={entry.fileName}>{entry.fileName}</a>}
      {entry?.feedback && <p className="text-sm bg-slate-50 p-3 rounded-lg">{entry.feedback}</p>}
      <div><Link className="btn-secondary inline-block" to={`/student/class/${encodeURIComponent(e.courseCode)}?week=${e.week}`}>{finalReports[e.courseCode] ? t('Consultar aula · acta finalizada', 'View classroom · report finalized') : t('Abrir actividad en el aula', 'Open classroom activity')}</Link></div>
    </section>)}
    {!assignments.some(a => filter === 'ALL' || a.status === filter) && <p className="panel text-sm text-slate-500">{t('No hay actividades en esta vista.', 'No activities in this view.')}</p>}
  </div>;
}
