import { getMarsBridge } from "#/api/mars/mars-tunnel-backend";
import { ConversationPanel } from "#/components/features/conversation-panel/conversation-panel";
import { useActiveBackend } from "#/contexts/active-backend-context";
import { ProjectSidebar } from "#/components/features/projects/project-sidebar/project-sidebar";
import { useProjectView } from "#/hooks/query/use-conversation-project";
import { useOptionalConversationId } from "#/hooks/use-conversation-id";
import { MarsSessionPanel } from "./mars-session-panel";

export default function BackendConversationList() {
  const { backend } = useActiveBackend();
  const projectView = useProjectView();
  const { conversationId } = useOptionalConversationId();

  // A Managed Agents session's unit of work is the session, so its agent's
  // sessions replace the list, with this session's conversations nested.
  const showMarsSessions =
    Boolean(backend.marsSessionId) && getMarsBridge() !== null;

  if (projectView) {
    return (
      <ProjectSidebar
        projectId={projectView.projectId}
        conversationId={
          projectView.onProjectPage ? undefined : (conversationId ?? undefined)
        }
        onProjectPage={projectView.onProjectPage}
      />
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Avoid overflow-hidden here: ConversationPanel's header uses `-ml-2.5` +
          `w-[calc(100%+0.625rem)]` to full-bleed the divider with `md:pr-0` on
          the aside; clipping would inset the border. Scroll stays on the inner
          list. */}
      <div className="flex min-h-0 w-full flex-1 flex-col">
        {showMarsSessions ? (
          <MarsSessionPanel backend={backend} />
        ) : (
          <ConversationPanel />
        )}
      </div>
    </div>
  );
}
