#!/usr/bin/env node
import { Command } from "commander";
import chalk from "chalk";
import ora from "ora";
import { createInterface } from "readline";
import { execSync } from "child_process";
import {
  detectClients,
  readConfig,
  writeConfig,
  buildServerEntry,
  listInstalled,
} from "../src/config.js";
import { searchRegistry, getServer, REGISTRY } from "../src/registry.js";

const program = new Command();

program
  .name("mcpx")
  .description("The missing package manager for MCP servers")
  .version("0.1.0");

// ── mcpx list ────────────────────────────────────────────────────────────────
program
  .command("list [query]")
  .alias("search")
  .description("List available MCP servers (or search by name/tag)")
  .action((query) => {
    const results = searchRegistry(query);
    if (results.length === 0) {
      console.log(chalk.yellow(`No servers found for "${query}"`));
      return;
    }
    console.log(chalk.bold(`\n  Available MCP Servers${query ? ` matching "${query}"` : ""}:\n`));
    for (const [id, server] of results) {
      const tags = server.tags ? chalk.dim(` [${server.tags.join(", ")}]`) : "";
      console.log(`  ${chalk.cyan(id.padEnd(16))} ${server.description}${tags}`);
    }
    console.log(chalk.dim(`\n  Run ${chalk.white("mcpx add <name>")} to install a server.\n`));
  });

// ── mcpx add ─────────────────────────────────────────────────────────────────
program
  .command("add <server>")
  .description("Add an MCP server to your AI client config")
  .option("-c, --client <id>", "Target a specific client (claude|cursor|vscode|windsurf)")
  .option("--dry-run", "Preview config changes without writing")
  .action(async (serverId, opts) => {
    const server = getServer(serverId);
    if (!server) {
      console.error(chalk.red(`\n  ✗ Unknown server: ${serverId}`));
      console.log(chalk.dim(`  Run ${chalk.white("mcpx list")} to see available servers.\n`));
      process.exit(1);
    }

    // Pick client
    const clients = detectClients();
    let target;
    if (opts.client) {
      target = clients.find((c) => c.id === opts.client);
      if (!target) {
        console.error(chalk.red(`\n  ✗ Client "${opts.client}" not found or not installed.\n`));
        process.exit(1);
      }
    } else if (clients.length === 0) {
      console.error(chalk.red("\n  ✗ No supported AI clients detected."));
      console.log(chalk.dim("  Supported: Claude Desktop, Cursor, VS Code, Windsurf\n"));
      process.exit(1);
    } else if (clients.length === 1) {
      target = clients[0];
    } else {
      // Multiple clients — ask
      console.log(chalk.bold("\n  Multiple clients detected:\n"));
      clients.forEach((c, i) => {
        console.log(`  ${chalk.cyan(i + 1)}. ${c.name} (${c.configPath})`);
      });
      const idx = await prompt(`\n  Install to which client? [1-${clients.length}] `);
      target = clients[parseInt(idx) - 1] || clients[0];
    }

    // Collect env values if needed
    const envValues = {};
    if (server.envRequired && server.envRequired.length > 0) {
      console.log(chalk.bold(`\n  ${server.name} requires API keys:\n`));
      for (const key of server.envRequired) {
        const val = await prompt(`  ${chalk.cyan(key)}: `);
        if (val) envValues[key] = val;
      }
    }

    const entry = buildServerEntry(server, envValues);
    const config = readConfig(target.configPath);
    config.mcpServers[serverId] = entry;

    if (opts.dryRun) {
      console.log(chalk.bold("\n  Config preview (dry run):\n"));
      console.log(JSON.stringify({ mcpServers: { [serverId]: entry } }, null, 2));
      return;
    }

    const spinner = ora(`Installing ${server.name} for ${target.name}…`).start();
    try {
      writeConfig(target.configPath, config);
      spinner.succeed(
        chalk.green(`Installed ${chalk.bold(server.name)} → ${target.name}`)
      );
      console.log(chalk.dim(`  Config: ${target.configPath}\n`));

      if (server.envRequired && server.envRequired.some((k) => !envValues[k])) {
        console.log(
          chalk.yellow(
            `  ⚠ Don't forget to set these env vars in the config:\n  ${server.envRequired.join(", ")}\n`
          )
        );
      }

      console.log(chalk.dim("  Restart your AI client to apply changes.\n"));
    } catch (err) {
      spinner.fail(chalk.red(`Failed: ${err.message}`));
      process.exit(1);
    }
  });

// ── mcpx remove ──────────────────────────────────────────────────────────────
program
  .command("remove <server>")
  .alias("rm")
  .description("Remove an MCP server from your AI client config")
  .option("-c, --client <id>", "Target a specific client")
  .action(async (serverId, opts) => {
    const clients = detectClients();
    let target;
    if (opts.client) {
      target = clients.find((c) => c.id === opts.client);
    } else if (clients.length === 1) {
      target = clients[0];
    } else {
      // find which clients have this server installed
      const withServer = clients.filter((c) => {
        const cfg = readConfig(c.configPath);
        return cfg.mcpServers && cfg.mcpServers[serverId];
      });
      target = withServer[0] || clients[0];
    }

    if (!target) {
      console.error(chalk.red(`\n  ✗ No client found.\n`));
      process.exit(1);
    }

    const config = readConfig(target.configPath);
    if (!config.mcpServers[serverId]) {
      console.log(chalk.yellow(`\n  "${serverId}" is not installed in ${target.name}.\n`));
      return;
    }

    delete config.mcpServers[serverId];
    writeConfig(target.configPath, config);
    console.log(
      chalk.green(`\n  ✓ Removed ${serverId} from ${target.name}\n`)
    );
  });

// ── mcpx status ──────────────────────────────────────────────────────────────
program
  .command("status")
  .description("Show installed MCP servers across all clients")
  .action(() => {
    const installed = listInstalled();
    if (installed.length === 0) {
      console.log(chalk.yellow("\n  No supported AI clients found.\n"));
      return;
    }
    console.log(chalk.bold("\n  Installed MCP Servers:\n"));
    for (const { client, servers } of installed) {
      console.log(`  ${chalk.cyan(client.name)} (${chalk.dim(client.configPath)})`);
      if (servers.length === 0) {
        console.log(chalk.dim("    (none)"));
      } else {
        for (const s of servers) {
          const meta = getServer(s);
          const desc = meta ? chalk.dim(` — ${meta.description}`) : "";
          console.log(`    ${chalk.green("✓")} ${s}${desc}`);
        }
      }
      console.log();
    }
  });

// ── mcpx info ────────────────────────────────────────────────────────────────
program
  .command("info <server>")
  .description("Show details about an MCP server")
  .action((serverId) => {
    const server = getServer(serverId);
    if (!server) {
      console.error(chalk.red(`\n  ✗ Unknown server: ${serverId}\n`));
      process.exit(1);
    }
    console.log(chalk.bold(`\n  ${server.name}\n`));
    console.log(`  ${chalk.dim("Description:")} ${server.description}`);
    console.log(`  ${chalk.dim("Package:")}     ${server.package}`);
    if (server.envRequired)
      console.log(`  ${chalk.dim("Env vars:")}    ${server.envRequired.join(", ")}`);
    if (server.tags)
      console.log(`  ${chalk.dim("Tags:")}        ${server.tags.join(", ")}`);
    if (server.url)
      console.log(`  ${chalk.dim("Docs:")}        ${server.url}`);
    console.log();
  });

// ── helpers ──────────────────────────────────────────────────────────────────
function prompt(question) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

program.parse();
