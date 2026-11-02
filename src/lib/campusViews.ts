import type { User } from '../types/user';
import type { Evaluation, Enrollment, LearningEntry } from '../store/useCampusStore';

export function studentAssignments(user: User | null, evaluations: Evaluation[], entries: LearningEntry[], enrollments: Enrollment[]) {
  return evaluations.filter(e => e.kind !== 'FORUM' && enrollments.some(n => n.userId === user?.id && n.courseCode === e.courseCode)).map(e => {
    const entry = entries.find(n => n.evaluationId === e.id && n.userId === user?.id);
    const status = entry?.score !== undefined ? 'GRADED' : entry ? 'SUBMITTED' : 'PENDING';
    return { evaluation: e, entry, status };
  });
}
