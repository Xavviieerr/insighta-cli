#!/usr/bin/env node

import { program } from "commander";
import { login } from "../commands/login.js";
import { logout } from "../commands/logout.js";
import { whoami } from "../commands/whoami.js";

program.command("login").action(login);
program.command("logout").action(logout);
program.command("whoami").action(whoami);

program.parse();
