import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { SidebarConversationList } from "#/components/features/sidebar/sidebar-conversation-list";
import { NavigationProvider } from "#/context/navigation-context";
import { extension } from "#/extension";
import ConversationView from "#/routes/conversation";
import { CONVERSATION_LAUNCH_PREFIX } from "#/stores/conversation-launch-store";

// Observe module evaluation, not just render calls. An unused static import
// still blocks a hosted terminal while the browser downloads its dependencies.
const imports = vi.hoisted((): string[] => []);
vi.mock("#/contexts/websocket-provider-wrapper", () => {
  imports.push("websocket");
  return { WebSocketProviderWrapper: () => null };
});
vi.mock("#/components/features/conversation-panel/conversation-panel", () => {
  imports.push("panel");
  return { ConversationPanel: () => null };
});
vi.mock("#/components/features/chat/conversation-launch-view", () => {
  imports.push("launch");
  return {
    ConversationLaunchView: ({ launchId }: { launchId: string }) => (
      <span>{launchId}</span>
    ),
  };
});

function hosted(conversationId: string) {
  return (
    <NavigationProvider
      value={{
        conversationId,
        currentPath: "/conversations/" + conversationId,
        isNavigating: false,
        navigate: vi.fn(),
      }}
    >
      <SidebarConversationList collapsed={false} />
      <ConversationView />
    </NavigationProvider>
  );
}

it("opens hosted terminals without loading standalone views and loads startup only for launch URLs", async () => {
  extension.CliConversation = ({ react, id }) =>
    react.createElement("main", null, id);
  extension.MachineList = ({ react, id }) =>
    react.createElement("nav", null, id);
  try {
    const { rerender } = render(hosted("first"));
    expect(screen.getByRole("main")).toHaveTextContent("first");
    rerender(hosted("second"));
    expect(screen.getByRole("navigation")).toHaveTextContent("second");
    expect(imports).toEqual([]);
    const launchId = CONVERSATION_LAUNCH_PREFIX + "third";
    rerender(hosted(launchId));
    expect(
      await screen.findByText(launchId, { selector: "span" }),
    ).toBeVisible();
    expect(imports).toEqual(["launch"]);
  } finally {
    delete extension.CliConversation;
    delete extension.MachineList;
  }
});
