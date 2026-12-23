import { lazy, Suspense, useSyncExternalStore } from "react";
import { extension } from "#/extension";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { redirect } from "react-router";
import { readPinnedHomeRoute } from "#/hooks/use-pinned-home-route";

/**
 * With a home pin set for the active backend + org, `/` redirects to the
 * pinned page. `readPinnedHomeRoute` only returns routes that currently
 * resolve (never `/` itself), so a stale pin falls back to the default
 * home with no error and no redirect loop; the built-in home stays
 * reachable unmodified at /conversations.
 */
export const clientLoader = () => {
  const pinnedRoute = readPinnedHomeRoute();
  if (pinnedRoute) return redirect(pinnedRoute);
  return null;
};

const Home = lazy(() => import("./home"));

// A host can warm the shared router and sidebar while another page is open.
// Removing data-preload activates Home once. Hiding a previously shown
// frame never unmounts a composer or loses a draft.
function preloading() {
  return (
    !!extension.CliConversation &&
    window.frameElement?.getAttribute("data-preload") === "true"
  );
}

function subscribe(activate: () => void) {
  const frame = window.frameElement;
  if (!frame || !preloading()) return () => {};
  const observer = new MutationObserver(() => {
    if (!preloading()) {
      observer.disconnect();
      activate();
    }
  });
  observer.observe(frame, {
    attributes: true,
    attributeFilter: ["data-preload"],
  });
  return () => observer.disconnect();
}

export default function IndexHome() {
  const hidden = useSyncExternalStore(subscribe, preloading, () => false);
  if (hidden) return null;
  return (
    <Suspense fallback={<LoadingSpinner size="large" />}>
      <Home />
    </Suspense>
  );
}
