/**
 * Built-in registry of popular MCP servers.
 * Community can contribute via pull requests.
 */
export const REGISTRY = {
  // --- Official / Major ---
  github: {
    name: "GitHub MCP Server",
    package: "@modelcontextprotocol/server-github",
    description: "Manage GitHub repos, issues, PRs, and more",
    envRequired: ["GITHUB_PERSONAL_ACCESS_TOKEN"],
    tags: ["git", "github", "official"],
    url: "https://github.com/modelcontextprotocol/servers/tree/main/src/github",
  },
  filesystem: {
    name: "Filesystem MCP Server",
    package: "@modelcontextprotocol/server-filesystem",
    description: "Read and write local files",
    args: ["/path/to/allowed/directory"],
    tags: ["files", "official"],
    url: "https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem",
  },
  postgres: {
    name: "PostgreSQL MCP Server",
    package: "@modelcontextprotocol/server-postgres",
    description: "Query and inspect PostgreSQL databases",
    envRequired: ["POSTGRES_CONNECTION_STRING"],
    tags: ["database", "sql", "official"],
    url: "https://github.com/modelcontextprotocol/servers/tree/main/src/postgres",
  },
  brave: {
    name: "Brave Search MCP Server",
    package: "@modelcontextprotocol/server-brave-search",
    description: "Web and local search via Brave Search API",
    envRequired: ["BRAVE_API_KEY"],
    tags: ["search", "web", "official"],
    url: "https://github.com/modelcontextprotocol/servers/tree/main/src/brave-search",
  },
  slack: {
    name: "Slack MCP Server",
    package: "@modelcontextprotocol/server-slack",
    description: "Read and post Slack messages",
    envRequired: ["SLACK_BOT_TOKEN", "SLACK_TEAM_ID"],
    tags: ["slack", "messaging", "official"],
    url: "https://github.com/modelcontextprotocol/servers/tree/main/src/slack",
  },
  puppeteer: {
    name: "Puppeteer MCP Server",
    package: "@modelcontextprotocol/server-puppeteer",
    description: "Browser automation and web scraping",
    tags: ["browser", "scraping", "official"],
    url: "https://github.com/modelcontextprotocol/servers/tree/main/src/puppeteer",
  },
  fetch: {
    name: "Fetch MCP Server",
    package: "@modelcontextprotocol/server-fetch",
    description: "Fetch web pages and convert to Markdown",
    tags: ["web", "fetch", "official"],
    url: "https://github.com/modelcontextprotocol/servers/tree/main/src/fetch",
  },
  memory: {
    name: "Memory MCP Server",
    package: "@modelcontextprotocol/server-memory",
    description: "Persistent key-value memory for AI agents",
    tags: ["memory", "official"],
    url: "https://github.com/modelcontextprotocol/servers/tree/main/src/memory",
  },
  sqlite: {
    name: "SQLite MCP Server",
    package: "@modelcontextprotocol/server-sqlite",
    description: "Read and write SQLite databases",
    tags: ["database", "sqlite", "official"],
    url: "https://github.com/modelcontextprotocol/servers/tree/main/src/sqlite",
  },
  // --- Community ---
  "linear": {
    name: "Linear MCP Server",
    package: "mcp-linear",
    description: "Manage Linear issues and projects",
    envRequired: ["LINEAR_API_KEY"],
    tags: ["project-management", "community"],
    url: "https://github.com/jerhadf/linear-mcp-server",
  },
  "notion": {
    name: "Notion MCP Server",
    package: "@notionhq/notion-mcp-server",
    description: "Read and write Notion pages and databases",
    envRequired: ["NOTION_API_KEY"],
    tags: ["notion", "notes", "community"],
    url: "https://github.com/makenotion/notion-mcp-server",
  },
  "figma": {
    name: "Figma MCP Server",
    package: "figma-mcp",
    description: "Access Figma designs and components",
    envRequired: ["FIGMA_ACCESS_TOKEN"],
    tags: ["design", "figma", "community"],
    url: "https://github.com/GLips/Figma-Context-MCP",
  },
};

export function searchRegistry(query) {
  if (!query) return Object.entries(REGISTRY);
  const q = query.toLowerCase();
  return Object.entries(REGISTRY).filter(([id, server]) => {
    return (
      id.includes(q) ||
      server.name.toLowerCase().includes(q) ||
      server.description.toLowerCase().includes(q) ||
      (server.tags && server.tags.some((t) => t.includes(q)))
    );
  });
}

export function getServer(id) {
  return REGISTRY[id] || null;
}
