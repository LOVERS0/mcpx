import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { homedir } from "os";
import { join, dirname } from "path";

/**
 * Detects installed AI clients and returns their config paths.
 */
export function detectClients() {
  const home = homedir();
  const candidates = [
    {
      id: "claude",
      name: "Claude Desktop",
      paths: [
        join(home, "Library", "Application Support", "Claude", "claude_desktop_config.json"), // macOS
        join(home, "AppData", "Roaming", "Claude", "claude_desktop_config.json"),              // Windows
        join(home, ".config", "Claude", "claude_desktop_config.json"),                         // Linux
      ],
    },
    {
      id: "cursor",
      name: "Cursor",
      paths: [
        join(home, ".cursor", "mcp.json"),
      ],
    },
    {
      id: "vscode",
      name: "VS Code (Copilot)",
      paths: [
        join(home, ".vscode", "mcp.json"),
        join(home, "Library", "Application Support", "Code", "User", "settings.json"),
      ],
    },
    {
      id: "windsurf",
      name: "Windsurf",
      paths: [
        join(home, ".codeium", "windsurf", "mcp_config.json"),
      ],
    },
  ];

  return candidates
    .map((client) => {
      const found = client.paths.find((p) => existsSync(p));
      return found ? { ...client, configPath: found } : null;
    })
    .filter(Boolean);
}

/**
 * Read a client's MCP config (creates empty one if missing).
 */
export function readConfig(configPath) {
  if (!existsSync(configPath)) {
    return { mcpServers: {} };
  }
  try {
    const raw = readFileSync(configPath, "utf8");
    const parsed = JSON.parse(raw);
    // VS Code stores MCP under mcp.servers, others under mcpServers
    if (parsed.mcp && parsed.mcp.servers) {
      return { mcpServers: parsed.mcp.servers, _raw: parsed, _vscode: true };
    }
    if (!parsed.mcpServers) parsed.mcpServers = {};
    return parsed;
  } catch {
    return { mcpServers: {} };
  }
}

/**
 * Write a client's MCP config back to disk.
 */
export function writeConfig(configPath, config) {
  const dir = dirname(configPath);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  let toWrite;
  if (config._vscode && config._raw) {
    // Merge back into VS Code settings
    const raw = config._raw;
    raw.mcp = raw.mcp || {};
    raw.mcp.servers = config.mcpServers;
    toWrite = raw;
  } else {
    // Remove internal flags before writing
    const { _raw, _vscode, ...clean } = config;
    toWrite = clean;
  }

  writeFileSync(configPath, JSON.stringify(toWrite, null, 2));
}

/**
 * Build the mcpServers entry for a server from the registry.
 */
export function buildServerEntry(server, envValues = {}) {
  const entry = {
    command: "npx",
    args: ["-y", server.package, ...(server.args || [])],
  };

  if (server.envRequired && server.envRequired.length > 0) {
    entry.env = {};
    for (const key of server.envRequired) {
      entry.env[key] = envValues[key] || `YOUR_${key}`;
    }
  }

  return entry;
}

/**
 * List installed servers across all detected clients.
 */
export function listInstalled() {
  const clients = detectClients();
  const result = [];
  for (const client of clients) {
    const config = readConfig(client.configPath);
    const servers = Object.keys(config.mcpServers || {});
    result.push({ client, servers });
  }
  return result;
}
