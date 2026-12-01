// The session-start hook: prints what `lexika brain context` prints, which Claude Code adds to
// the session's context.
//
// It goes through Node and a shell because npm installs `lexika` on Windows as a `.cmd` shim,
// which a hook cannot start by name from every shell Claude Code may use there. It always exits
// 0 and never prints an error: a session must start the same whether or not Lexika answers.
import { spawnSync } from 'node:child_process'

const result = spawnSync('lexika brain context', {
  shell: true,
  encoding: 'utf8',
  timeout: 18_000,
  windowsHide: true
})

if (result.status === 0 && result.stdout.trim()) {
  process.stdout.write(result.stdout)
} else {
  // The command itself answers 0 in every state it knows (signed out, no Brain chosen, Lexika
  // not answering), so anything else means the CLI is not installed or could not start.
  process.stdout.write(
    'The Lexika plugin is installed, but the `lexika` command did not run, so the Lexika Brain memory is off in this session. `npm install -g @lexika/cli` installs it, and `lexika auth login` signs in.\n'
  )
}
