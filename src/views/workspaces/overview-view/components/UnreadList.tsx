'use client';

import { isToday } from 'date-fns';
import { CheckCheck, Hash } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import type { ChannelWithUnread } from '@/domains/channel/model/channel';
import { getChannelColor } from '@/domains/channel/ui/channel-identity';
import type { Conversation } from '@/domains/conversation/model/conversations';
import { PresenceIndicator } from '@/domains/presence/ui/presence-indicator';
import { Link } from '@/shared/i18n/navigation';
import { Avatar } from '@/shared/ui/avatar';

import styles from './UnreadList.module.scss';

// ==================== TYPES ====================

interface UnreadListProps {
  workspaceId: string;
  conversations: Conversation[];
  channels: ChannelWithUnread[];
}

// ==================== CONSTANTS ====================

const MAX_VISIBLE_UNREAD = 99;

// ==================== HELPERS ====================

function formatCount(count: number) {
  return count > MAX_VISIBLE_UNREAD ? `${MAX_VISIBLE_UNREAD}+` : count;
}

function formatTime(locale: string, isoDate: string) {
  const date = new Date(isoDate);
  const options: Intl.DateTimeFormatOptions = isToday(date)
    ? { hour: '2-digit', minute: '2-digit' }
    : { day: 'numeric', month: 'short' };

  return new Intl.DateTimeFormat(locale, options).format(date);
}

// ==================== CAUGHT UP ====================

export function CaughtUp() {
  const t = useTranslations('workspace.overview');

  return (
    <div className={styles.caughtUp}>
      <CheckCheck size={20} aria-hidden="true" />
      <div>
        <p className={styles.caughtUpTitle}>{t('caughtUpTitle')}</p>
        <p className={styles.caughtUpText}>{t('caughtUpText')}</p>
      </div>
    </div>
  );
}

// ==================== LIST ====================

export function UnreadList({
  workspaceId,
  conversations,
  channels,
}: UnreadListProps) {
  const t = useTranslations('workspace.overview');
  const conversation = useTranslations('conversation');
  const locale = useLocale();

  return (
    <ul className={styles.list}>
      {/* ==================== DIRECT MESSAGES ==================== */}

      {conversations.map(item => {
        const person = item.otherUser;
        const name = `${person.firstName} ${person.lastName}`.trim();
        const initials =
          `${person.firstName.charAt(0)}${person.lastName.charAt(0)}`.toUpperCase();
        const last = item.lastMessage;

        return (
          <li key={`dm-${item.id}`}>
            <Link
              href={{
                pathname:
                  '/workspaces/[workspaceId]/conversations/[conversationId]',
                params: { workspaceId, conversationId: item.id },
              }}
              className={styles.row}
              aria-label={`${name}, ${t('unread', { count: item.unreadCount })}`}
            >
              <Avatar
                initials={initials}
                size="md"
                className={styles.avatar}
                status={
                  <PresenceIndicator status={person.status} withLabel={false} />
                }
              />
              <span className={styles.body}>
                <span className={styles.top}>
                  <span className={styles.name}>{name}</span>
                  {last && (
                    <time className={styles.time} dateTime={last.createdAt}>
                      {formatTime(locale, last.createdAt)}
                    </time>
                  )}
                </span>
                <span className={styles.bottom}>
                  <span className={styles.preview}>
                    {last?.content ?? conversation('noMessages')}
                  </span>
                  <span className={styles.badge} aria-hidden="true">
                    {formatCount(item.unreadCount)}
                  </span>
                </span>
              </span>
            </Link>
          </li>
        );
      })}

      {/* ==================== CHANNELS ==================== */}

      {channels.map(item => (
        <li key={`channel-${item.id}`}>
          <Link
            href={{
              pathname: '/workspaces/[workspaceId]/channels/[channelId]',
              params: { workspaceId, channelId: item.id },
            }}
            className={styles.row}
            aria-label={`${item.name}, ${t('unread', { count: item.unreadCount })}`}
          >
            <span className={styles.channelMark} aria-hidden="true">
              <Hash size={18} style={{ color: getChannelColor(item.id) }} />
            </span>
            <span className={styles.body}>
              <span className={styles.top}>
                <span className={styles.name}>{item.name}</span>
              </span>
              <span className={styles.bottom}>
                <span className={styles.preview}>
                  {t('newMessages', { count: item.unreadCount })}
                </span>
                <span className={styles.badge} aria-hidden="true">
                  {formatCount(item.unreadCount)}
                </span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
