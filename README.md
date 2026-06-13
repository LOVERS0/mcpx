# mcpx

> The missing package manager for MCP servers.

Install, configure, and manage [Model Context Protocol](https://modelcontextprotocol.io) servers across Claude, Cursor, VS Code, and Windsurf — **with a single command**.

```bash
npx mcpx add github
```

No more manually editing JSON config files. No more hunting for the right package name.

---

## Why?

Adding an MCP server today means:

1. Googling the npm package name
2. Finding the right config path for your client
3. Manually editing a JSON file (hoping you don't break it)
4. Figuring out which env vars to set
5. Restarting your client

With `mcpx`, it's just:

```bash
mcpx add github
# → detects Claude/Cursor/Windsurf
# → prompts for GITHUB_PERSONAL_ACCESS_TOKEN
# → writes the config
# → done
```

---

## Install

```bash
npm install -g mcpx
# or use without installing:
npx mcpx <command>
```

---

## Usage

### List available servers

```bash
mcpx list
mcpx list database    # search by name or tag
```

### Add a server

```bash
mcpx add github
mcpx add postgres
mcpx add brave
```

Supports multiple AI clients — if you have more than one, `mcpx` will ask which to configure.

### Remove a server

```bash
mcpx remove github
mcpx rm postgres
```

### Check what's installed

```bash
mcpx status
```

### Get server details

```bash
mcpx info github
```

### Target a specific client

```bash
mcpx add github --client cursor
mcpx add github --client claude
```

### Preview changes without writing

```bash
mcpx add github --dry-run
```

---

## Supported Clients

| Client | Config Location |
|---|---|
| Claude Desktop | `~/Library/Application Support/Claude/claude_desktop_config.json` |
| Cursor | `~/.cursor/mcp.json` |
| VS Code (Copilot) | `~/.vscode/mcp.json` |
| Windsurf | `~/.codeium/windsurf/mcp_config.json` |

---

## Available Servers

| Name | Description | Tags |
|---|---|---|
| `github` | Manage GitHub repos, issues, PRs | git, official |
| `filesystem` | Read and write local files | files, official |
| `postgres` | Query PostgreSQL databases | database, official |
| `brave` | Web search via Brave API | search, official |
| `slack` | Read and post Slack messages | messaging, official |
| `puppeteer` | Browser automation and scraping | browser, official |
| `fetch` | Fetch web pages as Markdown | web, official |
| `memory` | Persistent key-value memory | memory, official |
| `sqlite` | Read and write SQLite databases | database, official |
| `linear` | Manage Linear issues | project-management |
| `notion` | Read and write Notion pages | notes |
| `figma` | Access Figma designs | design |

**Want to add a server?** [Open a PR](https://github.com/yourusername/mcpx/pulls) to update `src/registry.js`.

---

## Contributing

```bash
git clone https://github.com/yourusername/mcpx
cd mcpx
npm install
node bin/mcpx.js list
```

To add a new server to the registry, edit [`src/registry.js`](src/registry.js):

```js
yourserver: {
  name: "Your Server Name",
  package: "npm-package-name",
  description: "What it does",
  envRequired: ["YOUR_API_KEY"],   // optional
  tags: ["category"],
  url: "https://github.com/...",
},
```

---

## Roadmap

- [ ] `mcpx update` — update all installed servers
- [ ] `mcpx doctor` — validate configs and env vars
- [ ] Remote registry (community-contributed servers)
- [ ] Shell completions (bash/zsh/fish)
- [ ] `mcpx init` — interactive setup wizard

---

## License

MIT

---

*Built because configuring MCP servers by hand is tedious. If this saves you time, consider [sponsoring](https://github.com/sponsors/yourusername) ❤️*
