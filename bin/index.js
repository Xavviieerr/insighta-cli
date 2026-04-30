#!/usr/bin/env node

import "dotenv/config";
import { program } from "commander";
import { login } from "../commands/login.js";
import { logout } from "../commands/logout.js";
import { whoami } from "../commands/whoami.js";

program
	.name("insighta")
	.description("Insighta Labs CLI — Profile Intelligence Platform")
	.version("1.0.0");

// ── Auth commands ─────────────────────────────────────────────────────────────
program.command("login").description("Log in via GitHub OAuth").action(login);

program
	.command("logout")
	.description("Log out and clear local session")
	.action(logout);

program
	.command("whoami")
	.description("Show the currently logged-in user")
	.action(whoami);

program.parse();
