import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders the learning dashboard and primary navigation", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "今天，读一点。" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "开始第一篇" }),
    ).toBeInTheDocument();
  });

  it("opens the yearly learning history from the recent activity panel", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(
      screen.getByRole("button", {
        name: `查看 ${new Date().getFullYear()} 年学习记录`,
      }),
    );

    expect(screen.getByRole("dialog", { name: "学习记录" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "学习记录" }),
    ).toBeInTheDocument();
  });
});
