import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { withRefreshLock } from "./refresh-lock";

type LockCallback = () => Promise<unknown>;

/** Lets one holder in at a time, like the browser does across tabs. */
const createLocks = () => {
  let tail: Promise<unknown> = Promise.resolve();

  return {
    request: (_name: string, callback: LockCallback) => {
      const result = tail.then(callback);
      tail = result.catch(() => undefined);

      return result;
    },
  };
};

beforeEach(() => {
  vi.stubGlobal("navigator", { locks: createLocks() });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("withRefreshLock", () => {
  it("starts the second refresh only after the first has finished", async () => {
    const events: string[] = [];
    const refresh = (tab: string) => async () => {
      events.push(`${tab} start`);
      await Promise.resolve();
      events.push(`${tab} end`);
    };

    await Promise.all([withRefreshLock(refresh("a")), withRefreshLock(refresh("b"))]);

    expect(events).toEqual(["a start", "a end", "b start", "b end"]);
  });

  it("passes on a refused refresh without sending it again", async () => {
    const refresh = vi.fn().mockRejectedValue(new Error("refused"));

    await expect(withRefreshLock(refresh)).rejects.toThrow("refused");
    expect(refresh).toHaveBeenCalledOnce();
  });

  it("lets the waiting tabs go one by one after a refresh that failed", async () => {
    let running = 0;
    const refresh = vi.fn(async () => {
      running += 1;
      expect(running).toBe(1);
      await Promise.resolve();
      running -= 1;

      return "token";
    });
    const timedOut = withRefreshLock(() => Promise.reject(new Error("timeout")));

    const waiting = Promise.all([withRefreshLock(refresh), withRefreshLock(refresh)]);

    await expect(timedOut).rejects.toThrow("timeout");
    await expect(waiting).resolves.toEqual(["token", "token"]);
  });

  it("still refreshes in a browser without locks", async () => {
    vi.stubGlobal("navigator", {});

    await expect(withRefreshLock(() => Promise.resolve("token"))).resolves.toBe("token");
  });
});
