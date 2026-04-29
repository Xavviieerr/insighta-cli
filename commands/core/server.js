import express from "express";

export const startCallbackServer = () => {
	const app = express();

	app.get("/callback", (req, res) => {
		res.send("Callback received");
	});

	const PORT = 4000;

	app.listen(PORT, () => {
		console.log(`Callback server running on ${PORT}`);
	});
};
