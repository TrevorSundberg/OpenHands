import { extension } from "#/extension";
import React from "react";
import { useOptionalConversationId } from "#/hooks/use-conversation-id";

const BackendConversationList = React.lazy(
  () => import("./backend-conversation-list"),
);

interface SidebarConversationListProps {
  /**
   * Whether the surrounding sidebar rail is rendering in its collapsed icon-
   * only variant. Passed from `SidebarRailBody` so the mobile drawer (which
   * renders an expanded rail regardless of the persisted desktop state) can
   * force this list back on.
   */
  collapsed: boolean;
}

/**
 * Conversation list section rendered inside the sidebar nav. The list itself
 * scrolls independently from the rest of the nav.
 *
 * In a project view (a project's page, or a conversation in a project) the
 * project's own conversations replace the list.
 *
 * In the collapsed sidebar variant the list reduces each row to a status
 * indicator + hover-preview.
 *
 * On desktop the aside uses `pr-0` so this list is full width to the rail;
 * nav links above keep their own horizontal padding.
 */
export function SidebarConversationList({
  collapsed,
}: SidebarConversationListProps) {
  const { conversationId } = useOptionalConversationId();
  const Machines = extension.MachineList;
  if (collapsed) return null;
  if (Machines) return <Machines react={React} id={conversationId} />;
  return (
    <React.Suspense fallback={null}>
      <BackendConversationList />
    </React.Suspense>
  );
}
