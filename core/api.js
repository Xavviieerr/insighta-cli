import axios from "axios";
import {
	getTokens,
	saveTokens,
	clearTokens,
	refreshTokens,
} from "./tokenManager.js";

export const api = axios.create({
	baseURL: process.env.BASE_URL,
});

// Attach token on every request
api.interceptors.request.use((config) => {
	const tokens = getTokens();
	if (tokens?.access_token) {
		config.headers.Authorization = `Bearer ${tokens.access_token}`;
	}
	config.headers["X-API-Version"] = "1";
	return config;
});

// On 401 — try refresh once, then give up
api.interceptors.response.use(
	(response) => response,
	async (error) => {
		const original = error.config;

		if (error.response?.status === 401 && !original._retried) {
			original._retried = true;

			const newTokens = await refreshTokens();

			if (newTokens) {
				original.headers.Authorization = `Bearer ${newTokens.access_token}`;
				return api(original);
			}

			// Refresh also failed — session is dead
			clearTokens();
			console.error("\n❌ Session expired. Please run: insighta login\n");
			process.exit(1);
		}

		return Promise.reject(error);
	},
);
