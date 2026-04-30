import fs from "fs-extra";
import path from "path";
import axios from "axios";

const CREDENTIALS_DIR = path.join(
	process.env.HOME || process.env.USERPROFILE,
	".insighta",
);

const CREDENTIALS_FILE = path.join(CREDENTIALS_DIR, "credentials.json");

/**
 * Save tokens and username to ~/.insighta/credentials.json
 */
export const saveTokens = ({ accessToken, refreshToken, username }) => {
	fs.outputJsonSync(CREDENTIALS_FILE, {
		access_token: accessToken,
		refresh_token: refreshToken,
		username,
	});
};

/**
 * Read tokens from disk. Returns null if file does not exist or is unreadable.
 */
export const getTokens = () => {
	if (!fs.existsSync(CREDENTIALS_FILE)) return null;
	try {
		const data = fs.readJsonSync(CREDENTIALS_FILE);
		// Basic shape check
		if (!data?.access_token || !data?.refresh_token) return null;
		return data;
	} catch {
		return null;
	}
};

/**
 * Delete the credentials file — used on logout.
 */
export const clearTokens = () => {
	if (fs.existsSync(CREDENTIALS_FILE)) {
		fs.removeSync(CREDENTIALS_FILE);
	}
};

/**
 * Call POST /auth/refresh with the stored refresh token.
 * On success: saves new tokens to disk and returns them.
 * On failure: returns null (caller should prompt re-login).
 */
export const refreshTokens = async () => {
	const tokens = getTokens();
	if (!tokens?.refresh_token) return null;

	try {
		const res = await axios.post(
			`${process.env.BASE_URL}/auth/refresh`,
			{ refresh_token: tokens.refresh_token },
			{ headers: { "Content-Type": "application/json" } },
		);

		const { access_token, refresh_token } = res.data;

		saveTokens({
			accessToken: access_token,
			refreshToken: refresh_token,
			username: tokens.username,
		});

		return { access_token, refresh_token };
	} catch {
		return null;
	}
};
