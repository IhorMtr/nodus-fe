'use client';

import { useMemo } from 'react';

import { useAnnouncementsQuery } from '@/domains/announcement/model/announcements';
import { useChannelsQuery } from '@/domains/channel/model/channel';
import { useConversationsQuery } from '@/domains/conversation/model/conversations';
import {
  getWorkspaceMemberName,
  useWorkspaceMembersQuery,
} from '@/domains/workspace/model/members';
import {
  canManageWorkspace,
  useWorkspaceMetricsQuery,
  useWorkspaceQuery,
} from '@/domains/workspace/model/workspace';

// ==================== CONSTANTS ====================

const RECENT_ANNOUNCEMENTS = 3;
const VISIBLE_MEMBERS = 6;

// ==================== PAGE QUERIES ====================

export function useOverviewView(workspaceId: string) {
  const workspace = useWorkspaceQuery(workspaceId);
  const channels = useChannelsQuery(workspaceId);
  const conversations = useConversationsQuery(workspaceId);
  const announcements = useAnnouncementsQuery(workspaceId);
  const members = useWorkspaceMembersQuery(workspaceId);

  // ==================== PERMISSIONS ====================

  const canViewMetrics = canManageWorkspace(workspace.data?.role);
  const metrics = useWorkspaceMetricsQuery(
    workspaceId,
    workspace.isSuccess &&
      workspace.isFetchedAfterMount &&
      !workspace.isFetching &&
      canViewMetrics
  );

  // ==================== UNREAD ====================

  // Direct messages are addressed to the user, so they come before channels.
  const unreadConversations = useMemo(() => {
    const items = (conversations.data ?? []).filter(
      item => item.unreadCount > 0
    );
    items.sort((first, second) =>
      (second.lastMessage?.createdAt ?? second.updatedAt).localeCompare(
        first.lastMessage?.createdAt ?? first.updatedAt
      )
    );
    return items;
  }, [conversations.data]);

  const unreadChannels = useMemo(() => {
    const items = (channels.data ?? []).filter(item => item.unreadCount > 0);
    items.sort((first, second) => second.unreadCount - first.unreadCount);
    return items;
  }, [channels.data]);

  const unread = {
    conversations: unreadConversations,
    channels: unreadChannels,
    isPending: channels.isPending || conversations.isPending,
    isError: channels.isError || conversations.isError,
    isEmpty: unreadConversations.length === 0 && unreadChannels.length === 0,
    retry: () => {
      if (channels.isError) void channels.refetch();
      if (conversations.isError) void conversations.refetch();
    },
  };

  // ==================== ANNOUNCEMENTS ====================

  const recentAnnouncements = useMemo(() => {
    const published = (announcements.data ?? []).filter(
      item => item.publishedAt !== null
    );
    published.sort((first, second) =>
      (second.publishedAt ?? '').localeCompare(first.publishedAt ?? '')
    );
    return published.slice(0, RECENT_ANNOUNCEMENTS);
  }, [announcements.data]);

  const authorNames = useMemo(() => {
    const names = new Map<string, string>();
    for (const member of members.data ?? []) {
      names.set(member.userId.toLowerCase(), getWorkspaceMemberName(member));
    }
    return names;
  }, [members.data]);

  // ==================== TEAM ====================

  const visibleMembers = useMemo(() => {
    const items = [...(members.data ?? [])];
    items.sort((first, second) => {
      const firstOnline = first.status === 'online';
      const secondOnline = second.status === 'online';
      if (firstOnline !== secondOnline) {
        return firstOnline ? -1 : 1;
      }
      return getWorkspaceMemberName(first).localeCompare(
        getWorkspaceMemberName(second)
      );
    });
    return items.slice(0, VISIBLE_MEMBERS);
  }, [members.data]);

  const onlineCount = (members.data ?? []).filter(
    member => member.status === 'online'
  ).length;

  return {
    workspace,
    announcements,
    members,
    metrics,
    canViewMetrics,
    unread,
    recentAnnouncements,
    authorNames,
    visibleMembers,
    onlineCount,
  };
}
