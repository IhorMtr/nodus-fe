'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { PresenceIndicator } from '@/domains/presence/ui/presence-indicator';
import {
  getWorkspaceMemberInitials,
  getWorkspaceMemberName,
} from '@/domains/workspace/model/members';
import { Avatar } from '@/shared/ui/avatar';

import { LatestAnnouncements } from './components/LatestAnnouncements';
import {
  OverviewSection,
  SectionEmpty,
  SectionFeedback,
} from './components/OverviewSection';
import { CaughtUp, UnreadList } from './components/UnreadList';
import {
  ActivityPeriodSwitch,
  WorkspaceActivity,
  type ActivityPeriod,
} from './components/WorkspaceActivity';
import { useOverviewView } from './hooks/use-overview-view';
import styles from './OverviewView.module.scss';

// ==================== PAGE VIEW ====================

export function OverviewView({ workspaceId }: { workspaceId: string }) {
  // ==================== CONTEXT ====================

  const t = useTranslations('workspace.overview');
  const presence = useTranslations('presence');
  const roles = useTranslations('invite.roles');
  const locale = useLocale();
  const state = useOverviewView(workspaceId);
  const [period, setPeriod] = useState<ActivityPeriod>(7);

  // ==================== DERIVED STATE ====================

  const workspace = state.workspace.data;
  const metrics = state.canViewMetrics ? state.metrics.data : undefined;
  const unreadTotal =
    state.unread.conversations.length + state.unread.channels.length;
  const activitySince = metrics
    ? new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }).format(
        new Date(
          period === 7
            ? metrics.activity.last7Days.since
            : metrics.activity.last30Days.since
        )
      )
    : null;

  // ==================== RENDER ====================

  return (
    <div className={styles.page}>
      {/* ==================== WORKSPACE HEADER ==================== */}

      <header className={styles.header}>
        <h1>{workspace?.name ?? t('workspaceFallback')}</h1>
        <p className={styles.headerMeta}>
          {state.members.isSuccess && (
            <>
              <span>
                {t('memberCount', { count: state.members.data.length })}
              </span>
              <span className={styles.online}>
                <PresenceIndicator status="online" withLabel={false} />
                {presence('online', { count: state.onlineCount })}
              </span>
            </>
          )}
          {workspace && (
            <span>{t('yourRole', { role: roles(workspace.role) })}</span>
          )}
        </p>
      </header>

      <div className={styles.layout}>
        <div className={styles.main}>
          {/* ==================== UNREAD ==================== */}

          <OverviewSection
            id="overview-unread"
            title={t('unreadTitle')}
            meta={unreadTotal > 0 ? unreadTotal : undefined}
          >
            {state.unread.isPending || state.unread.isError ? (
              <SectionFeedback
                loading={state.unread.isPending}
                error={state.unread.isError}
                onRetry={state.unread.retry}
              />
            ) : state.unread.isEmpty ? (
              <CaughtUp />
            ) : (
              <UnreadList
                workspaceId={workspaceId}
                conversations={state.unread.conversations}
                channels={state.unread.channels}
              />
            )}
          </OverviewSection>

          {/* ==================== ANNOUNCEMENTS ==================== */}

          <OverviewSection
            id="overview-announcements"
            title={t('announcementsTitle')}
            action={{
              label: t('viewAll'),
              href: {
                pathname: '/workspaces/[workspaceId]/announcements',
                params: { workspaceId },
              },
            }}
          >
            {state.announcements.isSuccess ? (
              state.recentAnnouncements.length > 0 ? (
                <LatestAnnouncements
                  workspaceId={workspaceId}
                  items={state.recentAnnouncements}
                  authorNames={state.authorNames}
                />
              ) : (
                <SectionEmpty>{t('announcementsEmpty')}</SectionEmpty>
              )
            ) : (
              <SectionFeedback
                loading={state.announcements.isPending}
                error={state.announcements.isError}
                onRetry={() => void state.announcements.refetch()}
                rows={2}
              />
            )}
          </OverviewSection>
        </div>

        {/* ==================== TEAM ==================== */}

        <OverviewSection
          id="overview-team"
          title={t('teamTitle')}
          className={styles.team}
          action={{
            label: t('viewAll'),
            href: {
              pathname: '/workspaces/[workspaceId]/members',
              params: { workspaceId },
            },
          }}
        >
          {state.members.isSuccess ? (
            state.visibleMembers.length > 0 ? (
              <ul className={styles.memberList}>
                {state.visibleMembers.map(member => (
                  <li
                    key={member.userId}
                    data-offline={member.status === 'offline' || undefined}
                  >
                    <Avatar
                      initials={getWorkspaceMemberInitials(member)}
                      size="sm"
                      className={styles.memberAvatar}
                      status={
                        <PresenceIndicator
                          status={member.status}
                          withLabel={false}
                        />
                      }
                    />
                    <span className={styles.memberName}>
                      {getWorkspaceMemberName(member)}
                    </span>
                    {member.role !== 'Member' && (
                      <span className={styles.memberRole}>
                        {roles(member.role)}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <SectionEmpty>{t('teamEmpty')}</SectionEmpty>
            )
          ) : (
            <SectionFeedback
              loading={state.members.isPending}
              error={state.members.isError}
              onRetry={() => void state.members.refetch()}
              rows={4}
            />
          )}
        </OverviewSection>
      </div>

      {/* ==================== ACTIVITY (ADMINS) ==================== */}

      {state.canViewMetrics && (
        <OverviewSection
          id="overview-activity"
          title={t('activityTitle')}
          className={styles.activity}
          meta={activitySince && t('activitySince', { date: activitySince })}
          headerEnd={
            metrics && (
              <ActivityPeriodSwitch period={period} onChange={setPeriod} />
            )
          }
        >
          {metrics ? (
            <WorkspaceActivity metrics={metrics} period={period} />
          ) : (
            <SectionFeedback
              loading={state.metrics.isPending}
              error={state.metrics.isError}
              onRetry={() => void state.metrics.refetch()}
              rows={1}
            />
          )}
        </OverviewSection>
      )}
    </div>
  );
}
