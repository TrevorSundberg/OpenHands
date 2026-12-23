// Optional hooks supplied by the page that hosts Canvas. The host sets
// `window.__AGENT_CANVAS_EXTENSION__` before the client entry loads; every hook
// left unset keeps the stock behaviour. Hooks receive React from the caller
// because the host module is loaded outside this bundle.
import type React from "react";

type ReactModule = typeof React;

export interface CanvasExtension {
  /** The host owns the provider session and conversation content. */
  CliConversation?: (props: {
    react: ReactModule;
    id: string;
    navigation?: React.ReactNode;
  }) => React.ReactNode;
  /** Host directory shown in the existing mobile drawer and desktop rail. */
  MachineList?: (props: {
    react: ReactModule;
    id?: string | null;
  }) => React.ReactNode;
  /** Replaces the conversation status dot in the sidebar and header. */
  Activity?: (props: {
    react: ReactModule;
    id?: string | null;
    compact?: boolean;
  }) => React.ReactNode;
  /** Show only facts the server reported, never client defaults. */
  reportedFactsOnly: boolean;
  /** Receives every execution status the conversation socket reports. */
  liveStatus: (conversationId: string, status: unknown) => void;
  /** Called with the composer text just before it is submitted. */
  noteSubmission: (text: string) => void;
  /** True to deliver this message over HTTP even when the socket is open. */
  sendOverHttp: (message: unknown) => boolean;
  /** Extra request headers for a message the composer just submitted. */
  composerOptions: (
    message: unknown,
  ) => { headers?: Record<string, string> } | undefined;
  /** Message content for a chat submission; undefined keeps the default. */
  chatMessageContent?: (args: unknown) => unknown[];
  /** True when the host handled this composer key event. */
  historyKey: (event: React.KeyboardEvent) => boolean;
  useSenderText: (react: ReactModule, text: string, event: unknown) => string;
  useRestorePromptAction: (
    react: ReactModule,
    conversationId: string | null | undefined,
    event: unknown,
  ) => never[];
  usePromptAnchor: (
    react: ReactModule,
    conversationId: string | null | undefined,
    scroller: HTMLElement | null | undefined,
    rows: unknown[],
    rowKey: (row: never) => string,
  ) => void;
  workspaceFileLink: (
    href: string | undefined,
    conversation: unknown,
    base: unknown,
    origin: string,
  ) => string | undefined;
}

const host =
  (globalThis as { __AGENT_CANVAS_EXTENSION__?: Partial<CanvasExtension> })
    .__AGENT_CANVAS_EXTENSION__ ?? {};

export const extension: CanvasExtension = {
  reportedFactsOnly: false,
  liveStatus: () => {},
  noteSubmission: () => {},
  sendOverHttp: () => false,
  composerOptions: () => undefined,
  historyKey: () => false,
  useSenderText: (_react, text) => text,
  useRestorePromptAction: () => [],
  usePromptAnchor: () => {},
  workspaceFileLink: (href) => href,
  ...host,
};

/**
 * Runs `send` with the host's request options added to every POST `client`
 * makes, when the host recognises `message` as a composer submission.
 */
export async function withComposerOptions<T>(
  client: object,
  message: unknown,
  send: () => Promise<T>,
  notify = false,
): Promise<T> {
  const options = extension.composerOptions(message);
  if (!options) return send();
  type Post = (url: string, data?: unknown, request?: object) => unknown;
  const http = (client as { client: { post: Post } }).client;
  const post = http.post.bind(http);
  http.post = (url, data, request) =>
    post(url, data, { ...request, ...options });
  try {
    return await send();
  } finally {
    if (notify) window.dispatchEvent(new Event("kinmen-composer-sent"));
  }
}
