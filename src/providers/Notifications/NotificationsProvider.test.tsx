import { render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { mockHandle, mockDeactivate, clients } = vi.hoisted(() => ({
  mockHandle: vi.fn(),
  mockDeactivate: vi.fn(),
  clients: [] as Array<{
    onConnect: () => void;
    subscribe: ReturnType<typeof vi.fn>;
  }>,
}));

vi.mock("@stomp/stompjs", () => ({
  Client: class {
    onConnect: () => void;
    subscribe = vi.fn();
    activate = vi.fn();
    deactivate = mockDeactivate;
    constructor(options: { onConnect: () => void }) {
      this.onConnect = options.onConnect;
      clients.push(this);
    }
  },
}));

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));

vi.mock("@sito/dashboard-app", () => ({
  useAuth: () => ({ account: { id: 1, token: "t" } }),
  useNotification: () => ({ showNotification: vi.fn() }),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }),
}));

vi.mock("hooks/useOnlineStatus", () => ({ useOnlineStatus: () => true }));

vi.mock("./utils", () => ({
  buildNotificationsSocketUrl: () => "ws://test",
  handleNotificationSocketMessage: mockHandle,
}));

import { NotificationsProvider } from "./NotificationsProvider";

describe("NotificationsProvider", () => {
  beforeEach(() => {
    clients.length = 0;
    mockHandle.mockReset();
    mockDeactivate.mockReset();
    mockDeactivate.mockResolvedValue(undefined);
  });

  it("logs a failed socket message handler", async () => {
    const error = new Error("bad frame");
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockHandle.mockRejectedValue(error);

    render(
      <NotificationsProvider>
        <span>child</span>
      </NotificationsProvider>,
    );
    clients[0].onConnect();
    const onFrame = clients[0].subscribe.mock.calls[0][1] as (
      f: unknown,
    ) => void;
    onFrame({ body: "x" });

    await waitFor(() =>
      expect(spy).toHaveBeenCalledWith(
        "Notification socket message failed:",
        error,
      ),
    );
    spy.mockRestore();
  });

  it("logs a failed deactivate on unmount", async () => {
    const error = new Error("close failed");
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockDeactivate.mockRejectedValue(error);

    const { unmount } = render(
      <NotificationsProvider>
        <span>child</span>
      </NotificationsProvider>,
    );
    unmount();

    await waitFor(() =>
      expect(spy).toHaveBeenCalledWith(
        "Notifications socket deactivate failed:",
        error,
      ),
    );
    spy.mockRestore();
  });
});
