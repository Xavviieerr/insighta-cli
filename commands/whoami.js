import chalk from "chalk";
import ora from "ora";
import { getTokens } from "../core/tokenManager.js";
import { api } from "../core/api.js";

export const whoami = async () => {
	const tokens = getTokens();

	if (!tokens?.access_token) {
		console.log(
			chalk.yellow("Not logged in.") + chalk.dim(" Run: insighta login"),
		);
		return;
	}

	const spinner = ora("Fetching your profile...").start();

	try {
		const res = await api.get("/auth/me");
		const { username, email, role, last_login_at } = res.data.data;

		spinner.stop();

		console.log("");
		console.log(chalk.bold("  Logged in as"));
		console.log(`  ${chalk.cyan("@" + username)}`);
		console.log("");
		console.log(
			`  ${chalk.dim("Email  ")}  ${email ?? chalk.dim("(not set)")}`,
		);
		console.log(
			`  ${chalk.dim("Role   ")}  ${role === "admin" ? chalk.red(role) : chalk.blue(role)}`,
		);
		console.log(
			`  ${chalk.dim("Last login")}  ${new Date(last_login_at).toLocaleString()}`,
		);
		console.log("");
	} catch (err) {
		spinner.fail(
			chalk.red(
				"Failed to fetch profile: " +
					(err.response?.data?.message ?? err.message),
			),
		);
	}
};
