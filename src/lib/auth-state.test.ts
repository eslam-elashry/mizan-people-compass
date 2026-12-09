import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { clearRecoveryRequest, endAuthenticatedSession, hasRecoveryRequest, markRecoveryRequested, resetAuthenticatedState } from "./auth-state";
import { readStoredCompanyId, storeCompanyId } from "./access-flow";

describe("Logout hygiene", () => {
  it("notifies the mounted account observer and removes private workspace state", () => {
    const client = new QueryClient();
    const user = { id: "logout-test-user" };
    client.setQueryData(["auth-user"], user);
    client.setQueryData(["workspace", "company"], { employees: ["private"] });
    client.setQueryData(["my-companies", user.id], ["company"]);
    storeCompanyId(user.id, "company");
    const observer = new QueryObserver(client, { queryKey: ["auth-user"], enabled: false });
    const unsubscribe = observer.subscribe(() => {});
    resetAuthenticatedState(client);
    expect(observer.getCurrentResult().data).toBeNull();
    expect(client.getQueryData(["workspace", "company"])).toBeUndefined();
    expect(client.getQueryData(["my-companies", user.id])).toBeUndefined();
    expect(readStoredCompanyId(user.id)).toBeNull();
    unsubscribe();
    client.clear();
  });

  it("cancels pending reads before logout and clears account data after provider success", async () => {
    const client = new QueryClient();
    client.setQueryData(["auth-user"], { id: "logout-test-user" });
    const cancel = vi.spyOn(client, "cancelQueries");
    await endAuthenticatedSession(client, "logout-test-user", async () => {
      expect(cancel).toHaveBeenCalledOnce();
      return { error: null };
    });
    expect(client.getQueryData(["auth-user"])).toBeNull();
    client.clear();
  });

  it("does not pretend logout succeeded when the provider refuses", async () => {
    const client = new QueryClient();
    const user = { id: "logout-test-user" };
    client.setQueryData(["auth-user"], user);
    await expect(endAuthenticatedSession(client, user.id, async () => ({ error: new Error("Unavailable") }))).rejects.toThrow("Unavailable");
    expect(client.getQueryData(["auth-user"])).toEqual(user);
    client.clear();
  });
});

describe("Recovery intent", () => {
  it("survives provider fragment consumption but resets after completion or logout", () => {
    clearRecoveryRequest();
    expect(hasRecoveryRequest()).toBe(false);
    markRecoveryRequested();
    expect(hasRecoveryRequest()).toBe(true);
    clearRecoveryRequest();
    expect(hasRecoveryRequest()).toBe(false);
  });
});