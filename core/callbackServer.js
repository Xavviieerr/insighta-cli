import http from "http";

const PORT = process.env.CLI_CALLBACK_PORT || 4000;

/**
 * Starts a temporary HTTP server on localhost that waits for GitHub
 * to redirect back with tokens after your backend finishes OAuth.
 *
 * Returns a Promise that resolves with { accessToken, refreshToken, username }
 * or rejects on error. The server closes itself once the callback is received.
 */
export const startCallbackServer = () => {
	return new Promise((resolve, reject) => {
		const server = http.createServer((req, res) => {
			const url = new URL(req.url, `http://localhost:${PORT}`);

			// Only handle the /callback path — ignore favicon etc.
			if (url.pathname !== "/callback") {
				res.writeHead(404);
				res.end("Not found");
				return;
			}

			const accessToken = url.searchParams.get("access_token");
			const refreshToken = url.searchParams.get("refresh_token");
			const username = url.searchParams.get("username");
			const error = url.searchParams.get("error");

			// Respond to the browser tab that GitHub redirected to
			res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
			res.end(`
				<!DOCTYPE html>
				<html>
					<head>
						<title>${error ? "Login failed" : "Login successful"}</title>
						<style>
							body {
								font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
								display: flex;
								align-items: center;
								justify-content: center;
								height: 100vh;
								margin: 0;
								background: #f9fafb;
							}
							.card {
								text-align: center;
								padding: 48px 40px;
								background: white;
								border-radius: 12px;
								box-shadow: 0 2px 16px rgba(0,0,0,0.08);
								max-width: 380px;
							}
							.icon { font-size: 48px; margin-bottom: 16px; }
							h2 { margin: 0 0 8px; font-size: 20px; color: #111; }
							p { margin: 0; color: #6b7280; font-size: 14px; }
						</style>
					</head>
					<body>
						<div class="card">
							<div class="icon">${error ? "❌" : "✅"}</div>
							<h2>${error ? "Login failed" : "Login successful"}</h2>
							<p>${error ?? "You can close this tab and return to your terminal."}</p>
						</div>
					</body>
				</html>
			`);

			// Close server — job done
			server.close();

			if (error || !accessToken) {
				reject(new Error(error ?? "No access token received from server"));
				return;
			}

			resolve({ accessToken, refreshToken, username });
		});

		server.on("error", (err) => {
			if (err.code === "EADDRINUSE") {
				reject(
					new Error(
						`Port ${PORT} is already in use. ` +
							`Close any other running CLI instances and try again.`,
					),
				);
			} else {
				reject(err);
			}
		});

		server.listen(PORT);
	});
};
