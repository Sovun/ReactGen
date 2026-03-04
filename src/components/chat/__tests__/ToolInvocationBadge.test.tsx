import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge } from "../ToolInvocationBadge";

afterEach(() => {
  cleanup();
});

function makeInvocation(
  toolName: string,
  args: Record<string, unknown>,
  state = "result",
  result: unknown = "Success"
) {
  return { toolName, args, state, result };
}

test("str_replace_editor + create shows 'Creating Card.tsx'", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "src/Card.tsx" })}
    />
  );
  expect(screen.getByText("Creating Card.tsx")).toBeDefined();
});

test("str_replace_editor + str_replace shows 'Editing App.tsx'", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "str_replace", path: "src/App.tsx" })}
    />
  );
  expect(screen.getByText("Editing App.tsx")).toBeDefined();
});

test("str_replace_editor + insert shows 'Editing App.tsx'", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "insert", path: "src/App.tsx" })}
    />
  );
  expect(screen.getByText("Editing App.tsx")).toBeDefined();
});

test("str_replace_editor + undo_edit shows 'Undoing edit in App.tsx'", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "undo_edit", path: "src/App.tsx" })}
    />
  );
  expect(screen.getByText("Undoing edit in App.tsx")).toBeDefined();
});

test("str_replace_editor + view shows 'Viewing App.tsx'", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "view", path: "src/App.tsx" })}
    />
  );
  expect(screen.getByText("Viewing App.tsx")).toBeDefined();
});

test("file_manager + rename shows 'Renaming App.tsx'", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("file_manager", { command: "rename", path: "src/App.tsx" })}
    />
  );
  expect(screen.getByText("Renaming App.tsx")).toBeDefined();
});

test("file_manager + delete shows 'Deleting App.tsx'", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("file_manager", { command: "delete", path: "src/App.tsx" })}
    />
  );
  expect(screen.getByText("Deleting App.tsx")).toBeDefined();
});

test("unknown tool name shows raw tool name as fallback", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("some_unknown_tool", {})}
    />
  );
  expect(screen.getByText("some_unknown_tool")).toBeDefined();
});

test("missing path shows label without filename", () => {
  render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "create" })}
    />
  );
  expect(screen.getByText("Creating file")).toBeDefined();
});

test("pending state (no result) renders spinner", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolInvocation={{ toolName: "str_replace_editor", args: { command: "create", path: "src/Card.tsx" }, state: "call", result: undefined }}
    />
  );
  // Spinner has animate-spin class
  const spinner = container.querySelector(".animate-spin");
  expect(spinner).toBeDefined();
  expect(spinner).not.toBeNull();
});

test("completed state renders green dot and no spinner", () => {
  const { container } = render(
    <ToolInvocationBadge
      toolInvocation={makeInvocation("str_replace_editor", { command: "create", path: "src/Card.tsx" }, "result", "done")}
    />
  );
  const spinner = container.querySelector(".animate-spin");
  expect(spinner).toBeNull();

  const greenDot = container.querySelector(".bg-emerald-500");
  expect(greenDot).not.toBeNull();
});
