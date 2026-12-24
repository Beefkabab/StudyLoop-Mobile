import type { PIData, Study, UserRole } from './types';

export const UI = {
  background: '#F7F9FC',
  surface: '#FFFFFF',
  text: '#122033',
  secondary: '#526174',
  muted: '#65758A',
  primary: '#007DA8',
  primarySoft: '#EAF6FA',
  border: '#E5EBF1',
  radius: 16,
  gutter: 18,
} as const;

/** Presentation guard only. This is not server authentication or authorization. */
export function hasInstitutionWorkspace(role: UserRole, identity: PIData | null): boolean {
  return Boolean(identity && (role === 'pi' || role === 'coordinator'));
}

export type DiscoveryFilter = 'all' | 'remote' | 'healthy' | 'paid_high' | 'clinical_trial';

export function filterStudyList<T extends Study>(items: T[], search: string, filter: DiscoveryFilter): T[] {
  const query = search.trim().toLowerCase();
  return items.filter((study) => {
    if (query && ![study.title, study.summary, study.city, study.state, study.sponsorName]
      .some((value) => value.toLowerCase().includes(query))) return false;
    if (filter === 'remote' && study.locationType !== 'remote') return false;
    if (filter === 'healthy' && !study.healthyVolunteersAccepted) return false;
    if (filter === 'paid_high' && study.compensationAmount < 500) return false;
    if (filter === 'clinical_trial' && study.studyType !== 'clinical_trial') return false;
    return true;
  });
}
