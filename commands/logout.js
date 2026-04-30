import chalk from "chalk";
import ora from "ora";
import { getTokens, clearTokens } from "../core/tokenManager.js";
import { api } from "../core/api.js";

export const logout = async () => {
	const tokens = getTokens();

	if (!tokens?.refresh_token) {
		console.log(chalk.yellow("Not logged in."));
		return;
	}

	const spinner = ora("Logging out...").start();

	try {
		await api.post("/auth/logout", {
			refresh_token: tokens.refresh_token,
		});
		spinner.succeed(chalk.green("Logged out successfully."));
	} catch {
		// Even if the server call fails, clear local tokens anyway
		spinner.warn(chalk.yellow("Server unreachable — cleared local session."));
	} finally {
		clearTokens();
	}
};
