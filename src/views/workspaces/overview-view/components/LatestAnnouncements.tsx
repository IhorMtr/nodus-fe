'use client';

import { useLocale, useTranslations } from 'next-intl';

import type { Announcement } from '@/domains/announcement/model/announcements';
import { Link } from '@/shared/i18n/navigation';
import { Avatar, getNameInitials } from '@/shared/ui/avatar';

import styles from './LatestAnnouncements.module.scss';

// ==================== TYPES ====================

interface LatestAnnouncementsProps {
  workspaceId: string;
  items: Announcement[];
  authorNames: Map<string, string>;
}

// ==================== RENDER ====================

export function LatestAnnouncements({
  workspaceId,
  items,
  authorNames,
}: LatestAnnouncementsProps) {
  const t = useTranslations('workspace.overview');
  const locale = useLocale();
  const date = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' });
  const [latest, ...older] = items;

  const hrefFor = (id: string) => ({
    pathname: '/workspaces/[workspaceId]/announcements' as const,
    params: { workspaceId },
    query: { announcement: id },
  });
  const authorFor = (item: Announcement) =>
    authorNames.get(item.authorId.toLowerCase()) ?? t('unknownAuthor');

  if (!latest) {
    return null;
  }

  const latestAuthor = authorFor(latest);

  return (
    <div className={styles.root}>
      {/* ==================== LATEST ==================== */}

      <Link href={hrefFor(latest.id)} className={styles.latest}>
        <span className={styles.latestTitle}>{latest.title}</span>
        <span className={styles.latestContent}>{latest.content}</span>
        <span className={styles.meta}>
          <Avatar initials={getNameInitials(latestAuthor)} size="xs" />
          <span>{latestAuthor}</span>
          {latest.publishedAt && (
            <>
              <span aria-hidden="true">·</span>
              <time dateTime={latest.publishedAt}>
                {date.format(new Date(latest.publishedAt))}
              </time>
            </>
          )}
        </span>
      </Link>

      {/* ==================== EARLIER ==================== */}

      {older.length > 0 && (
        <ul className={styles.older}>
          {older.map(item => (
            <li key={item.id}>
              <Link href={hrefFor(item.id)} className={styles.olderLink}>
                <span className={styles.olderTitle}>{item.title}</span>
                <span className={styles.olderMeta}>
                  {authorFor(item)}
                  {item.publishedAt && (
                    <>
                      {' · '}
                      <time dateTime={item.publishedAt}>
                        {date.format(new Date(item.publishedAt))}
                      </time>
                    </>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
