# Install for agents

You are an AI coding assistant and the user asked you to set up Lexika. Do these steps in order.

## 1. Install the CLI

```sh
npm install -g @lexika/cli
lexika --version
```

It needs Node.js 20.3 or newer. Done when `lexika --version` prints a version.

## 2. Sign in

```sh
lexika auth login
```

This opens the user's browser and waits. Tell the user to sign in to Lexika and approve "Lexika CLI" there. Where no browser can open, run `lexika auth login --no-browser` and give the user the link to open on this same machine.

Done when `lexika auth status --json` exits 0. If `lexika account --json` then answers `PLAN_REQUIRED`, tell the user that the CLI works with Lexika's paid plans, and stop.

## 3. Install the skills

Claude Code, as a plugin (ask the user to restart Claude Code afterwards):

```sh
claude plugin marketplace add intelika-ai/lexika-skills
claude plugin install lexika@lexika
```

Every other assistant, or Claude Code without the plugin:

```sh
npx skills add intelika-ai/lexika-skills -g -y
```

## 4. Choose a workspace and a Brain

Run `lexika account --json`. With several workspaces, ask the user which one to use and run `lexika workspace use "<name>"`.

Ask whether the user wants a Brain as your long-term memory. If yes: `lexika brain list --json`, let them pick one or name a new one (`lexika brain create "<name>"`), then `lexika brain use "<name>"`. Outside the Claude Code plugin, show them `lexika brain setup --print --agent <your name>` and, on their yes, run it without `--print`.

## 5. Check and report

Run `lexika model list --kind image --json`. When it lists models, tell the user Lexika is ready and give two things to try: a picture or a video to make, and something to remember. Leave out file paths and internals.
