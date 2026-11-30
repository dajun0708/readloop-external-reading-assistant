import { render, screen } from "@testing-library/react";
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
});
