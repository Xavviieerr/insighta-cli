import open from "open";
import chalk from "chalk";
import ora from "ora";
import crypto from "crypto";
import { startCallbackServer } from "../core/callbackServer.js";
import { saveTokens, getTokens } from "../core/tokenManager.js";

const BASE_URL = process.env.BASE_URL;

export const login = async () => {
	// Already logged in?
	const existing = getTokens();
	if (existing?.access_token) {
		console.log(
			chalk.yellow(
				`Already logged in as ${chalk.bold("@" + existing.username)}`,
			),
		);
		console.log(chalk.dim("Run 'insighta logout' first to switch accounts."));
		return;
	}

	// Generate a random state — not used for PKCE here but
	// kept for traceability if needed later
	const state = crypto.randomBytes(16).toString("hex");

	// Start the local callback server BEFORE opening the browser.
	// It returns a promise that resolves when GitHub redirects back.
	const callbackPromise = startCallbackServer();

	// Build the URL pointing to your backend with source=cli
	const authURL = new URL(`${BASE_URL}/auth/github`);
	authURL.searchParams.set("source", "cli");
	authURL.searchParams.set("state", state);

	const spinner = ora("Opening GitHub in your browser...").start();

	try {
		await open(authURL.toString());
		spinner.text = "Waiting for GitHub authentication...";

		// Race the callback against a 2-minute timeout
		const timeout = new Promise((_, reject) =>
			setTimeout(
				() => reject(new Error("Login timed out after 2 minutes")),
				120_000,
			),
		);

		const { accessToken, refreshToken, username } = await Promise.race([
			callbackPromise,
			timeout,
		]);

		saveTokens({ accessToken, refreshToken, username });

		spinner.succeed(chalk.green(`Logged in as ${chalk.bold("@" + username)}`));
	} catch (err) {
		spinner.fail(chalk.red(`Login failed: ${err.message}`));
		process.exit(1);
	}
};
