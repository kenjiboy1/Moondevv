import { ServiceComponent, StatusIncident } from '../types/moondev';

function buildHistory(seed: number, issueDays: Record<number, { status: 'degraded' | 'maintenance'; uptime: number }>) {
  const days: { date: string; status: 'ok' | 'degraded' | 'maintenance'; uptime: number }[] = [];
  const baseDate = new Date(2026, 11, 19); // 19 dec 2026

  for (let i = 59; i >= 0; i--) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() - i);
    const formatted = d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
    const issue = issueDays[i];
    if (issue) {
      days.push({ date: formatted, status: issue.status, uptime: issue.uptime });
    } else {
      const minorJitter = ((i + seed) % 13 === 0) ? 99.98 : 100;
      days.push({ date: formatted, status: 'ok', uptime: minorJitter });
    }
  }
  return days;
}

export const SERVICE_COMPONENTS: ServiceComponent[] = [
  {
    id: 'tebex-delivery',
    name: 'Tebex & Licentielevering',
    description: 'Automatische uitgifte van Keymaster-toegang en open-source pakketten.',
    status: 'Operationeel',
    uptime: '99.98%',
    responseTime: '42ms',
    dailyHistory: buildHistory(3, { 22: { status: 'maintenance', uptime: 99.6 } }),
  },
  {
    id: 'docs-portal',
    name: 'Documentatie & API-portaal',
    description: 'Publieke documentatie, changelogs en SQL-migratiebestanden.',
    status: 'Operationeel',
    uptime: '100.0%',
    responseTime: '28ms',
    dailyHistory: buildHistory(7, {}),
  },
  {
    id: 'update-mirrors',
    name: 'Release & Update Mirrors',
    description: 'Distributie van nieuwe script-versies en compatibiliteitspatches.',
    status: 'Operationeel',
    uptime: '99.95%',
    responseTime: '61ms',
    dailyHistory: buildHistory(11, { 38: { status: 'degraded', uptime: 98.4 } }),
  },
  {
    id: 'discord-tickets',
    name: 'Discord Bot & Ticketsysteem',
    description: 'Klantverificatie, maatwerk-tickets en realtime updatemeldingen.',
    status: 'Operationeel',
    uptime: '99.92%',
    responseTime: '84ms',
    dailyHistory: buildHistory(19, { 9: { status: 'maintenance', uptime: 99.2 } }),
  },
];

export const STATUS_INCIDENTS: StatusIncident[] = [
  {
    id: 'inc-2026-12-10',
    date: '10 dec 2026 · 02:15 CET',
    title: 'Gepland onderhoud Discord-ticketbot',
    status: 'Afgerond',
    duration: '14 min',
    summary: 'Bot-nodes overgezet naar nieuwe runtime voor snellere rolverificatie bij Tebex-aankopen. Geen berichten verloren gegaan.',
  },
  {
    id: 'inc-2026-11-27',
    date: '27 nov 2026 · 19:40 CET',
    title: 'Database-index update voor release mirror EU-West',
    status: 'Afgerond',
    duration: '22 min',
    summary: 'Korte vertraging bij het ophalen van changelogs tijdens piekverkeer na release v1.4.2. Volledig opgelost.',
  },
  {
    id: 'inc-2026-11-11',
    date: '11 nov 2026 · 14:05 CET',
    title: 'Tijdelijke vertraging bij webhook-verificatie',
    status: 'Opgelost',
    duration: '18 min',
    summary: 'Externe rate-limit op een uitgaande webhook veroorzaakte vertraagde leveringsbevestigingen. Wachtrij-interval aangescherpt.',
  },
];
