import React from "react";
import { useCommandMenuStore } from "#/stores/command-menu-store";

const COMMAND_MENU_SHORTCUT_KEY = "k";
const CommandMenuDialog = React.lazy(() => import("./command-menu-dialog"));

export function CommandMenu() {
  const isOpen = useCommandMenuStore((state) => state.isOpen);
  const open = useCommandMenuStore((state) => state.open);

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLocaleLowerCase() === COMMAND_MENU_SHORTCUT_KEY
      ) {
        event.preventDefault();
        open();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!isOpen || typeof document === "undefined") {
    return null;
  }

  // Mounted only while open: search state resets on every open, and the
  // dialog sits in the modal focus stack exactly as long as it is shown.
  return (
    <React.Suspense fallback={null}>
      <CommandMenuDialog />
    </React.Suspense>
  );
}
