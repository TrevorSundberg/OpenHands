import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { extension } from "#/extension";
import IndexHome from "#/routes/index-home";

const loaded = vi.hoisted((): string[] => []);
vi.mock("#/routes/home", () => {
  loaded.push("home");
  return { default: () => <textarea /> };
});

it("loads the launcher on first selection, keeping its draft on later switches", async () => {
  const frame = document.createElement("iframe");
  frame.dataset.preload = "true";
  frame.dataset.visible = "false";
  vi.stubGlobal("frameElement", frame);
  extension.CliConversation = function Terminal() {
    return null;
  };
  try {
    const { rerender } = render(<IndexHome />);
    expect(loaded).toEqual([]);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    frame.dataset.visible = "true";
    delete frame.dataset.preload;
    const composer = await screen.findByRole("textbox");
    frame.dataset.visible = "false";
    rerender(<IndexHome />);
    expect(screen.getByRole("textbox")).toBe(composer);
    expect(loaded).toEqual(["home"]);
  } finally {
    vi.unstubAllGlobals();
    delete extension.CliConversation;
  }
});

it("renders the normal launcher without a host", async () => {
  render(<IndexHome />);
  expect(await screen.findByRole("textbox")).toBeVisible();
});
