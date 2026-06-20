# create-proposal-web

A powerful Antigravity (agy) plugin and skill that automates your prospect outreach workflow. It profiles a business prospect, generates tailored, high-converting website landing page mockups using Stitch, saves all resources locally, and drafts a beautifully customized outreach email directly to your Gmail.

## Features

- **Automated Prospect Profiling:** Instantly generate and save JSON profiles for your prospects.
- **Stitch Design System Integration:** Prompts Stitch to generate bespoke desktop and mobile responsive mockups (Landing Page, Careers, About, and tailored Sample Pages like e-commerce, POS, print shop).
- **Inline Image Outreach:** Automatically embeds generated desktop mockup screenshots inline into the HTML email content so the recipient sees the designs immediately.
- **Local Asset Management:** Downloads generated HTML screens, PNG screenshots, and configuration metadata directly into organized prospect folders.
- **Automated Gmail Outbox:** Drafts/sends highly personalized outreach emails using your configured templates and your local screenshots via the Google Workspace CLI.

---

## Installation in AI Environments

You can install and use this skill in different AI-native development environments:

### 1. Google Antigravity (`agy` / Gemini CLI)
Antigravity automatically discovers skills in global or workspace-level customization roots.
*   **Global Installation:** Clone or copy this directory to:
    `~/.gemini/config/skills/create-proposal-web/`
*   **Workspace Installation:** Clone or copy this directory to:
    `<your-workspace>/.agents/skills/create-proposal-web/`
*   **Direct Plugin Command:** Alternatively, install directly via:
    ```bash
    agy plugin install https://github.com/your-username/create-proposal-web.git
    ```

### 2. Cursor (AI Editor)
To make Cursor's Composer or Agent follow this workflow:
*   Copy [SKILL.md](SKILL.md) directly to your project's rules folder:
    `mkdir -p .cursor/rules && cp SKILL.md .cursor/rules/create-proposal-web.md`
*   Cursor will automatically index the file and apply its instructions to relevant chat contexts.

### 3. Claude Code (`claude` CLI)
Claude Code reads custom instructions from workspace-level files.
*   Place the skill folder in your active workspace under:
    `.agents/skills/create-proposal-web/`
*   Optionally, reference it in your project's `CLAUDE.md` file:
    ```markdown
    If executing prospect outreach or web proposals, follow the instructions in .agents/skills/create-proposal-web/SKILL.md.
    ```

---

## Setup

### 1. Configure Stitch MCP Server
This skill requires the Stitch MCP server to generate screens. Add the following config to your agent's MCP configurations (`~/.gemini/settings.json` or your platform's MCP settings):

```json
{
  "mcpServers": {
    "stitch": {
      "serverUrl": "https://stitch.googleapis.com/mcp",
      "headers": {
        "X-Goog-Api-Key": "YOUR_STITCH_API_KEY"
      }
    }
  }
}
```
*Replace `YOUR_STITCH_API_KEY` with your actual Google Stitch API credential key.*

### 2. Configure Profile and Paths
Before first use, run the interactive setup script to configure your personal profile metadata (name, title, email, and paths):

```bash
# Run the interactive setup script
node scripts/setup-skill-profile.mjs
```
This will generate a `config.json` that stores your email templates and directory preferences.

---

## Usage

This plugin is designed to be used autonomously by an Antigravity agent, but you can also run the CLI helper scripts manually.

### Agentic Usage
Simply tell your agent:
> *"Create a proposal for Acme Corp at 123 Main St, email contact@acme.com, phone 555-0192. They are a boutique coffee shop."*

The agent will read `SKILL.md` and execute the 5-step workflow automatically.

### Manual CLI Usage

**1. Profile a new business prospect**
```bash
node scripts/create-proposal.mjs profile "Acme Corp" "123 Main St" "contact@acme.com" "555-0192" "Boutique coffee shop"
```

**2. Download a Stitch-generated design screen**
```bash
node scripts/create-proposal.mjs download "https://stitch-url/proposal.html" "<prospectListDir>/Acme Corp/screens/desktop/landingpage.html"
```

**3. Create a Gmail outreach draft (attaching all screenshots under the screens folder)**
```bash
node scripts/create-proposal.mjs draft "Acme Corp" "contact@acme.com" "<prospectListDir>/Acme Corp/screens"
```

**4. Send the email directly**
```bash
node scripts/create-proposal.mjs send "Acme Corp" "contact@acme.com" "<prospectListDir>/Acme Corp/screens"
```

## Dependencies & Tool Installations (Less Hassle)

Before using or sharing this skill, ensure you have the required agent tools and editors installed. Here are the quick one-liner installation commands for different platforms:

### 1. Antigravity CLI (`agy`)
*   **macOS / Linux:**
    ```bash
    curl -fsSL https://antigravity.google/install.sh | sh
    ```
*   **Windows / npm:**
    ```bash
    npm install -g @google/antigravity-cli
    ```

### 2. Claude Code (`claude`)
*   **npm (Global):**
    ```bash
    npm install -g @anthropic-ai/claude-code
    ```

### 3. Cursor (AI Editor)
*   **Windows (winget):**
    ```bash
    winget install Cursor.Cursor
    ```
*   **macOS (Homebrew):**
    ```bash
    brew install --cask cursor
    ```
*   **Linux (Snap):**
    ```bash
    sudo snap install cursor --classic
    ```

### 4. Google Workspace CLI (`gws`) & OpenCode/OpenClaw
*   **gws CLI (Gmail & Google Sheets):**
    ```bash
    npm install -g @google/google-workspace-cli
    ```
*   **OpenCode / OpenClaw:**
    ```bash
    npm install -g @openclaw/cli
    ```
