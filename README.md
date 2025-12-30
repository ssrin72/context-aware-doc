# TargetProcess MCP Server

A **Model Context Protocol (MCP)** server that bridges your AI Editor (Cursor, Claude Desktop, VS Code) directly to **TargetProcess**.

This integration allows your AI agent to stop guessing and start knowing. It transforms "magic numbers" like `TP-<card-number>` into rich business requirements, acceptance criteria, and user stories, enabling **context-aware code explanation and generation**.

---

## ✨ Features

* **Automatic Context Injection:** AI agents can fetch full User Story/Bug details referenced in code comments or commit messages.
* **Business-First Explanations:** Forces the AI to explain *why* code exists (mapping to Acceptance Criteria) rather than just *what* it does.
* **Secure Authentication:** Supports granular Access Tokens to respect permissions.

---

## 🚀 Installation & Setup

Choose the method that fits your workflow.

### Option A: Docker (Recommended)
*Best for users who want a "set it and forget it" solution without managing Node.js dependencies.*

Add this configuration to your MCP Client settings (e.g., `mcp.json`):

```json
{
  "mcpServers": {
    "targetprocess": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "-e", "TP_DOMAIN",
        "-e", "TP_ACCESS_TOKEN",
        "-e", "TP_USER_EMAIL",
        "-e", "MCP_STRICT_MODE",
        "ghcr.io/aaronsb/apptio-target-process-mcp:latest"
      ],
      "env": {
        "TP_DOMAIN": "your-domain.tpondemand.com",
        "TP_ACCESS_TOKEN": "YOUR_GENERATED_TOKEN",
        "TP_USER_EMAIL": "your.email@company.com",
        "MCP_STRICT_MODE": "false"
      }
    }
  }
}

### Option B: Local Build 

Add this configuration to your MCP Client settings (e.g., `mcp.json`):

{
  "mcpServers": {
    "targetprocess": {
      "command": "node",
      "args": [
        "/ABSOLUTE/PATH/TO/apptio-target-process-mcp/build/index.js"
      ],
      "env": {
        "TP_DOMAIN": "your-domain.tpondemand.com",
        "TP_ACCESS_TOKEN": "YOUR_GENERATED_TOKEN",
        "TP_USER_EMAIL": "your.email@company.com",
        "MCP_STRICT_MODE": "false"
      }
    }
  }
}

## 🕹️ Usage

To ensure the AI always follows the "Business Logic" stricture, you can save the prompt as a reusable file.

### 1. Setup the Prompt File
Create a file named `base-prompt.md` in your project root (or a `.cursor/commands` folder) and paste the **Business Logic Protocol** rule set from the "base-prompt.md".

### 2. Running the Command
When interacting with the agent, simply reference the file to "load" the brain:

1.  Type `/base-prompt` to contextually link the rules.
2.  Add your specific question.

**Example Command:**
> /base-prompt Explain `@<path_to_target_file>`