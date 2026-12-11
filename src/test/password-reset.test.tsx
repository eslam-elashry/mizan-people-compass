import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.hoisted(() => ({ getUser: vi.fn(), updateUser: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => vi.fn(),
}));

import { PasswordReset } from "@/components/password-reset";
import { classifyPasswordUpdateError, clearRecoveryRequest, markRecoveryRequested } from "@/lib/auth-state";
import { I18nProvider } from "@/lib/i18n";

async function submitPassword(password: string) {
  markRecoveryRequested();
  const { container } = render(<I18nProvider><PasswordReset /></I18nProvider>);
  await waitFor(() => expect(container.querySelector("form")).not.toBeNull());
  fireEvent.change(container.querySelector('input[name="password"]')!, { target: { value: password } });
  fireEvent.change(container.querySelector('input[name="confirmPassword"]')!, { target: { value: password } });
  fireEvent.submit(container.querySelector("form")!);
  return container;
}

describe("Password reset save", () => {
  beforeEach(() => {
    auth.getUser.mockResolvedValue({ data: { user: { id: "recovery-user" } }, error: null });
    auth.updateUser.mockReset();
  });
  afterEach(() => { cleanup(); clearRecoveryRequest(); });

  it("tells the user to choose a different password when the provider rejects a weak one", async () => {
    auth.updateUser.mockResolvedValue({ data: { user: null }, error: { name: "AuthWeakPasswordError", code: "weak_password", status: 422, message: "Password is known to be weak and easy to guess, please choose a different one." } });
    const container = await submitPassword("password123");
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("كلمة المرور هذه شائعة وسهلة التخمين");
    expect(alert).not.toHaveTextContent("رابطاً جديداً");
    expect(screen.queryByText("تم تحديث كلمة المرور")).toBeNull();
    expect(container.querySelector("form")).not.toBeNull();
  });

  it("does not show success when the provider fails", async () => {
    auth.updateUser.mockResolvedValue({ data: { user: null }, error: { name: "AuthApiError", status: 500, message: "unexpected_failure" } });
    await submitPassword("a-long-unusual-phrase-91");
    expect(await screen.findByRole("alert")).toHaveTextContent("لم يتم حفظ أي تغيير");
    expect(screen.queryByText("تم تحديث كلمة المرور")).toBeNull();
  });

  it("shows success only after the provider accepts the password", async () => {
    auth.updateUser.mockResolvedValue({ data: { user: { id: "recovery-user" } }, error: null });
    await submitPassword("a-long-unusual-phrase-91");
    expect(await screen.findByText("تم تحديث كلمة المرور")).toBeInTheDocument();
    expect(auth.updateUser).toHaveBeenCalledWith({ password: "a-long-unusual-phrase-91" });
  });
});

describe("Password update failure reasons", () => {
  it("separates a rejected password from an expired session and a provider fault", () => {
    expect(classifyPasswordUpdateError({ code: "weak_password", status: 422 })).toBe("weak");
    expect(classifyPasswordUpdateError({ name: "AuthWeakPasswordError" })).toBe("weak");
    expect(classifyPasswordUpdateError({ code: "same_password", status: 422 })).toBe("same");
    expect(classifyPasswordUpdateError({ name: "AuthSessionMissingError" })).toBe("session");
    expect(classifyPasswordUpdateError({ status: 403, code: "session_not_found" })).toBe("session");
    expect(classifyPasswordUpdateError({ status: 500 })).toBe("provider");
    expect(classifyPasswordUpdateError(new Error("network"))).toBe("provider");
    expect(classifyPasswordUpdateError(null)).toBe("provider");
  });
});
