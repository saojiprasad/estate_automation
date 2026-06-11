import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LoginPage } from "./LoginPage";
import { login } from "../services/api";

vi.mock("../services/api", () => ({
  login: vi.fn(),
  setToken: vi.fn()
}));

describe("LoginPage", () => {
  it("submits seeded admin credentials", async () => {
    vi.mocked(login).mockResolvedValue({
      token: "token",
      user: { name: "Admin", email: "admin@example.com", role: "ADMIN" }
    });

    const onLogin = vi.fn();
    render(<LoginPage onLogin={onLogin} />);

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => expect(onLogin).toHaveBeenCalled());
    expect(login).toHaveBeenCalledWith("admin@example.com", "Admin123!");
  });
});

