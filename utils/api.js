import axios from "axios";
import chalk from "chalk";
import {
	getTokens,
	saveTokens,
	clearTokens,
	refreshTokens,
} from "./tokenManager.js";

export const api = axios.create({
	baseURL: process.env.BASE_URL,
	timeout: 15_000,
});

// ── Request interceptor: attach token + version header ───────────────────────
api.interceptors.request.use((config) => {
	const tokens = getTokens();

	if (tokens?.access_token) {
		config.headers.Authorization = `Bearer ${tokens.access_token}`;
	}

	// Required by spec — all /api/* requests must include this
	config.headers["X-API-Version"] = "1";

	return config;
});

// ── Response interceptor: auto-refresh on 401, clear on failure ──────────────
api.interceptors.response.use(
	(response) => response,
	async (error) => {
		const original = error.config;

		// Only attempt refresh once per request
		if (error.response?.status === 401 && !original._retried) {
			original._retried = true;

			const newTokens = await refreshTokens();

			if (newTokens) {
				// Retry the original request with the new access token
				original.headers.Authorization = `Bearer ${newTokens.access_token}`;
				return api(original);
			}

			// Refresh also failed — session is completely dead
			clearTokens();
			console.error(
				"\n" +
					chalk.red("✖ Session expired.") +
					chalk.dim(" Run: insighta login\n"),
			);
			process.exit(1);
		}

		return Promise.reject(error);
	},
);
