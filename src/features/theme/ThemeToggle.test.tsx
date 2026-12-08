import { configureStore } from "@reduxjs/toolkit";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { describe, expect, it } from "vitest";
import { uiReducer } from "@/store/uiSlice";
import { ThemeSync } from "./ThemeSync";
import { ThemeToggle } from "./ThemeToggle";

describe("ThemeToggle", () => {
  it("switches back and forth on every click", () => {
    const store = configureStore({ reducer: { ui: uiReducer } });
    render(
      <Provider store={store}>
        <ThemeSync />
        <ThemeToggle />
      </Provider>,
    );
    const button = () => screen.getByRole("button");
    const start = store.getState().ui.theme === "dark" ? "dark" : "light";
    const other = start === "dark" ? "light" : "dark";
    fireEvent.click(button());
    expect(document.documentElement.dataset.theme).toBe(other);
    fireEvent.click(button());
    expect(document.documentElement.dataset.theme).toBe(start);
    fireEvent.click(button());
    expect(document.documentElement.dataset.theme).toBe(other);
  });
});
