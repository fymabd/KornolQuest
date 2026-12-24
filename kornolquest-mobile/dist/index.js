import { registerCommand } from "@vendetta/commands";
import { findByProps, findByStoreName } from "@vendetta/metro";
import { showToast } from "@vendetta/ui/toasts";

const unregisters = [];

function copyToClipboard(text) {
	const clipboard = findByProps("setString") ?? findByProps("setClipboard");
	if (clipboard?.setString) {
		clipboard.setString(text);
		return true;
	}
	if (clipboard?.setClipboard) {
		clipboard.setClipboard(text);
		return true;
	}
	return false;
}

export default {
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
					console.error(e);
					showToast(`Failed: ${e?.message ?? e}`);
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
					if (currentUserId) {
						showToast("Switching account...");
					}
					auth.switchAccountToken(token);
				} catch (e) {
					console.error(e);
					showToast(`Login failed: ${e?.message ?? e}`);
				}
			},
		});

		unregisters.push(getCmd, loginCmd);
	},

	onUnload() {
		for (const unreg of unregisters) {
			try {
				unreg?.();
			} catch {}
		}
		unregisters.length = 0;
	},
};
