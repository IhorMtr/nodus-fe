'use client';

import { useLocale, useTranslations } from 'next-intl';

import type { WorkspaceMetrics } from '@/domains/workspace/model/workspace';

import styles from './WorkspaceActivity.module.scss';

// ==================== TYPES ====================

export type ActivityPeriod = 7 | 30;

// ==================== PERIOD SWITCH ====================

export function ActivityPeriodSwitch({
  period,
  onChange,
}: {
  period: ActivityPeriod;
  onChange: (period: ActivityPeriod) => void;
}) {
  const t = useTranslations('workspace.overview');

  return (
    <div className={styles.period} role="group" aria-label={t('periodLabel')}>
      {([7, 30] as const).map(value => (
        <button
          key={value}
          type="button"
          aria-pressed={period === value}
          onClick={() => onChange(value)}
        >
          {t(value === 7 ? 'last7Days' : 'last30Days')}
        </button>
      ))}
    </div>
  );
}

// ==================== STATS ====================

export function WorkspaceActivity({
  metrics,
  period,
}: {
  metrics: WorkspaceMetrics;
  period: ActivityPeriod;
}) {
  // ==================== DERIVED STATE ====================

  const t = useTranslations('workspace.overview');
  const locale = useLocale();
  const number = new Intl.NumberFormat(locale);

  const activity =
    period === 7 ? metrics.activity.last7Days : metrics.activity.last30Days;
  const totalMembers = metrics.totals.members;
  const activeShare =
    totalMembers > 0
      ? Math.min(100, Math.round((activity.activeMembers / totalMembers) * 100))
      : 0;

  const counters = [
    { key: 'channelMessages', value: activity.messages },
    { key: 'directMessages', value: activity.directMessages },
    { key: 'announcementsPublished', value: activity.announcements },
  ] as const;

  // ==================== RENDER ====================

  return (
    <dl className={styles.stats}>
      {/* ==================== ACTIVE MEMBERS ==================== */}

      <div className={`${styles.stat} ${styles.primary}`}>
        <dt>{t('activeMembers')}</dt>
        <dd>
          <span className={styles.value}>
            {number.format(activity.activeMembers)}
            <span className={styles.of}>
              {t('activeOfTotal', { total: number.format(totalMembers) })}
            </span>
          </span>
          <span
            className={styles.meter}
            role="meter"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={activeShare}
            aria-label={t('activeShare', { percent: activeShare })}
          >
            <span style={{ width: `${activeShare}%` }} />
          </span>
          <span className={styles.hint}>{t('activeMembersHint')}</span>
        </dd>
      </div>

      {/* ==================== COUNTERS ==================== */}

      {counters.map(counter => (
        <div key={counter.key} className={styles.stat}>
          <dt>{t(counter.key)}</dt>
          <dd>
            <span className={styles.value}>{number.format(counter.value)}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
