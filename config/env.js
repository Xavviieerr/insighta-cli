import dotenv from "dotenv";
dotenv.config();

export const config = {
	API_URL: process.env.API_URL,
	GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID,
};
