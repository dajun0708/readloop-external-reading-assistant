import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "./App";

describe("App", () => {
  it("renders the product promise and learning loop", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", {
        name: /让每一次阅读，[\s\S]*都成为下一次复习。/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "学习闭环" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("阅读与文章库已经可用");
  });
});
