import React from "react";
import { extension } from "#/extension";
import { useConversationId } from "#/hooks/use-conversation-id";
import { SidebarMobileMenuToggle } from "#/components/features/sidebar/sidebar-mobile-menu-toggle";
import { useSidebarMobileNavOptional } from "#/components/features/sidebar/sidebar-mobile-nav-context";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { CONVERSATION_LAUNCH_PREFIX } from "#/stores/conversation-launch-store";

// A host can supply the whole conversation. Neither a launch nor the
// standalone event stream should block a direct link to its terminal.
const StandaloneConversation = React.lazy(
  () => import("./standalone-conversation"),
);
const ConversationLaunchView = React.lazy(() =>
  import("#/components/features/chat/conversation-launch-view").then((m) => ({
    default: m.ConversationLaunchView,
  })),
);

export function ConversationView() {
  const mobileNav = useSidebarMobileNavOptional();
  const { conversationId } = useConversationId();
  const launch = conversationId.startsWith(CONVERSATION_LAUNCH_PREFIX);
  const Terminal = extension.CliConversation;
  if (Terminal && !launch) {
    return (
      <Terminal
        key={conversationId}
        react={React}
        id={conversationId}
        navigation={mobileNav ? <SidebarMobileMenuToggle /> : undefined}
      />
    );
  }
  return (
    <React.Suspense fallback={<LoadingSpinner size="large" />}>
      {launch ? (
        <ConversationLaunchView launchId={conversationId} />
      ) : (
        <StandaloneConversation />
      )}
    </React.Suspense>
  );
}

export default ConversationView;
