# Paramjeet Rout — Portfolio

Personal portfolio for **Paramjeet Rout** (Data Scientist — GenAI & ML Systems), built with a clean modular structure and full **Agent-Native** cloud support so external AI agents (MCP, A2A, HTTP, WebMCP, and `llms.txt`) can query exact, verified portfolio data.

## Project Structure

```text
/
├── index.html                    # Main portfolio page
├── about.html                    # About, education & certifications
├── projects.html                 # Selected case studies archive
├── hobbies.html                  # Interests & technical writing
├── server.js                     # Express server entry point
│
├── actions/                      # Agent-Native single-source-of-truth actions
│   ├── index.js                  # Shared registry, schema validation & dispatcher
│   ├── get-profile.js            # Bio, headline, location, education, certs
│   ├── list-projects.js          # All 17 prioritized projects (filterable)
│   ├── get-project.js            # Single project deep-dive & links
│   ├── get-experience.js         # Roles, metrics & work history
│   ├── get-skills.js             # 4 craft pillars & 63 grouped technologies
│   ├── get-contact.js            # Email, resume URL, socials & mentorship info
│   └── ask-portfolio.js          # Fact-grounded structured portfolio Q&A
│
├── src/
│   ├── data/portfolio-data.js    # Canonical portfolio facts shared across all actions
│   ├── client/                   # Browser JavaScript (theme, craft, projects, WebMCP)
│   ├── server/                   # Path allowlist & Agent-Native protocol adapter
│   └── styles/style.css          # Portfolio stylesheet (dark & light mode)
│
├── pages/case-studies/           # Deep-dive HTML case studies
├── public/                       # Static assets, portraits, logos, resume PDF & OG cards
├── data/                         # Auto-synced GitHub project metadata
├── partials/                     # Shared HTML header partial
├── scripts/                      # GitHub repo sync automation
└── tests/                        # Unit & integration tests (node:test)
```

## Agent-Native Cloud Interface

Every capability in `actions/` is exposed across all Agent-Native surfaces using one shared registry:

| Surface | Endpoint | Purpose |
| --- | --- | --- |
| **MCP Server (Streamable HTTP)** | `POST /mcp` | Connect Claude, ChatGPT MCP, Cursor, Claude Code, or Codex (`initialize` → `tools/list` → `tools/call`) |
| **Fetch-first MCP Catalog** | `GET /.well-known/mcp.json` | Machine-readable tool catalog with schemas |
| **Direct Tool Call** | `POST /mcp/tool/:name` | Call any action directly via JSON |
| **A2A Agent Card** | `GET /.well-known/agent-card.json` | Agent-to-Agent discovery metadata (alias: `/.well-known/agent.json`) |
| **A2A JSON-RPC** | `POST /_agent-native/a2a` | Agent-to-Agent task execution (`message/send`, alias: `POST /a2a`) |
| **HTTP Actions API** | `GET /actions` · `GET/POST /actions/:name` | Call any action from curl, scripts, or integrations |
| **WebMCP (Browser Tools)** | `document.modelContext` / `navigator.modelContext` | Page-local tool registration for browser agents |
| **LLM Dossier** | `GET /llms.txt` · `GET /llms-full.txt` | Plain Markdown summary & full verified portfolio record |

## Scripts

```bash
npm start       # Start Express server on port 3000
npm test        # Run all unit & Agent-Native protocol tests
npm run lint    # Syntax-check server, actions, data, and client modules
```
