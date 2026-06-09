# prompt-vault

> AI Prompt Manager -- manage, test, and version-control your AI prompts like code.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org/)
[![Status](https://img.shields.io/badge/status-active-brightgreen.svg)](https://github.com/Ch33syNai1a0/prompt-vault)

<p align="center">
  <strong>English</strong>
</p>

---

## What is prompt-vault?

Every AI practitioner has a growing collection of prompts -- scattered across notes,
chat histories, and config files. **prompt-vault** gives you a single CLI to store,
search, tag, export, and even live-test your prompts against LLMs.

```
$ prompt-vault add code-review "Review the following code for bugs..."
  Added: code-review

$ prompt-vault list
  3 prompt(s):

  code-review
    Tags: coding, quality
    Review the following code for bugs...

  meeting-summary
    Tags: productivity
    Summarize the following meeting transcript...

  blog-writer
    Tags: content, writing
    Write a blog post about...
```

## Quick Start

```bash
# 1. Install globally
npm install -g .

# 2. Store your first prompt
prompt-vault add my-prompt "Explain the following concept in simple terms:"

# 3. List all prompts
prompt-vault list

# 4. Test it against an LLM (requires OPENAI_API_KEY)
prompt-vault test my-prompt
```

## Features

- **Store & Organize** -- save prompts with tags for easy retrieval
- **Full CRUD** -- add, list, show, update, delete prompts
- **Tag System** -- categorize prompts with multi-tag support
- **Live Testing** -- test any prompt directly against OpenAI or compatible APIs
- **Export** -- export your vault as JSON or Markdown
- **Version-control Friendly** -- vault stored as plain JSON in `~/.prompt-vault/`
- **Zero Config** -- works out of the box, no setup required

## Installation

```bash
# Clone and install globally
git clone https://github.com/Ch33syNai1a0/prompt-vault.git
cd prompt-vault
npm install -g .
```

### Requirements

- Node.js 16 or higher
- (Optional) OpenAI API key for prompt testing

## Usage

```bash
# Add a prompt with tags
prompt-vault add code-review "Review this code for bugs and suggest improvements." coding,quality

# List all prompts
prompt-vault list

# Filter by tag or name
prompt-vault list coding

# Show full prompt content
prompt-vault show code-review

# Update a prompt
prompt-vault update code-review "Review this code for bugs, performance, and security."

# Add/change tags
prompt-vault tag code-review coding,quality,security

# Export all prompts as JSON
prompt-vault export json

# Export all prompts as Markdown
prompt-vault export markdown

# Delete a prompt
prompt-vault delete old-prompt

# Test a prompt against GPT-4o-mini
prompt-vault test code-review

# Test with a specific model
prompt-vault test code-review gpt-4o
```

## Configuration

| Variable | Description | Default |
|---|---|---|
| `OPENAI_API_KEY` | OpenAI API key (for `test` command) | None |
| `OPENAI_API_BASE` | API base URL (for Ollama, etc.) | `https://api.openai.com/v1` |

## Project Structure

```
prompt-vault/
    src/
        cli.js          # Main CLI with all commands
    package.json         # Node.js package config
    README.md            # You are here
    LICENSE              # MIT
```

Data is stored at `~/.prompt-vault/vault.json`.

## Use Cases

- **Prompt Engineering** -- manage multiple prompt variants and track which works best
- **Team Sharing** -- export vault to Markdown and share with the team
- **CI/CD Integration** -- version-control prompts alongside your codebase
- **Learning** -- collect and organize effective prompts as you discover them

## License

MIT -- see [LICENSE](LICENSE) for details.
