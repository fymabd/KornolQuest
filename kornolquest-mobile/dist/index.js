(function (exports, vendetta) {
  "use strict";

  const { commands, metro, ui } = vendetta;
  const { registerCommand } = commands;
  const { findByProps, findByStoreName } = metro;
  const { showToast } = ui.toasts;

  const unregisters = [];

  function copyToClipboard(text) {
    try {
      const clipboard = findByProps("setString") || findByProps("setClipboard");
      if (clipboard && typeof clipboard.setString === "function") {
        clipboard.setString(text);
        return true;
      }
      if (clipboard && typeof clipboard.setClipboard === "function") {
        clipboard.setClipboard(text);
        return true;
      }
    } catch (e) {}
    return false;
  }

  const plugin = {
    onLoad() {
      const getCmd = registerCommand({
        name: "token-get",
        displayName: "token-get",
        description: "Copies your current account token to clipboard",
        options: [],
        type: 1,
        execute() {
          try {
            const token = findByProps("getToken")?.getToken?.();
            if (!token) {
              showToast("Token not found");
              return;
            }
            if (copyToClipboard(token)) {
              showToast("Copied your token");
            } else {
              showToast("Clipboard API unavailable");
            }
          } catch (e) {
            showToast("Failed: " + (e?.message || e));
          }
        },
      });

      const loginCmd = registerCommand({
        name: "token-login",
        displayName: "token-login",
        description: "Switches account using a token",
        options: [
          {
            required: true,
            type: 3,
            name: "token",
            description: "Account token",
          },
        ],
        type: 1,
        execute(args) {
          try {
            const token = args?.find((a) => a.name === "token")?.value?.trim();
            if (!token) {
              showToast("Provide a token");
              return;
            }
            const auth = findByProps("login", "logout", "switchAccountToken");
            if (!auth?.switchAccountToken) {
              showToast("switchAccountToken not found");
              return;
            }
            const currentUserId = findByStoreName("UserStore")?.getCurrentUser?.()?.id;
            if (currentUserId) showToast("Switching account...");
            auth.switchAccountToken(token);
          } catch (e) {
            showToast("Login failed: " + (e?.message || e));
          }
        },
      });

      unregisters.push(getCmd, loginCmd);
    },

    onUnload() {
      for (const unreg of unregisters) {
        try {
          if (typeof unreg === "function") unreg();
        } catch (e) {}
      }
      unregisters.length = 0;
    },
  };

  exports.default = plugin;
  Object.defineProperty(exports, "__esModule", { value: true });
  return exports;
})({}, vendetta);
