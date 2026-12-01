// Checks the repository before a release: every manifest parses, every skill's frontmatter is
// within the Agent Skills limits and names its own folder, the shared reference is the same in
// both skill sets, the plugin's texts are within OpenAI's stated limits, and the plugin's
// skills name no shell command (ChatGPT has no shell). usage: node scripts/check.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')
const problems = []
const read = path => readFileSync(join(root, path), 'utf8')
const json = path => {
  try {
    return JSON.parse(read(path))
  } catch (error) {
    problems.push(`${path}: not valid JSON (${error.message})`)
    return {}
  }
}

for (const path of [
  '.claude-plugin/marketplace.json',
  '.claude-plugin/plugin.json',
  '.cursor-plugin/plugin.json',
  '.agents/plugins/marketplace.json',
  'hooks/hooks.json',
  'plugins/lexika/mcp.json'
]) {
  json(path)
}

function checkSkills(folder, pluginName) {
  const names = readdirSync(join(root, folder))
  for (const name of names) {
    const path = `${folder}/${name}/SKILL.md`
    const text = read(path)
    const frontmatter = /^---\n([\s\S]*?)\n---\n/.exec(text.replace(/\r\n/g, '\n'))
    if (!frontmatter) {
      problems.push(`${path}: no frontmatter`)
      continue
    }
    const field = key => new RegExp(`^${key}: (.*)$`, 'm').exec(frontmatter[1])?.[1] ?? ''
    if (field('name') !== name) problems.push(`${path}: name "${field('name')}" is not its folder's name`)
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) problems.push(`${path}: the name is not a valid skill name`)
    if (pluginName && `${pluginName}:${name}`.length > 64) problems.push(`${path}: plugin and skill name together pass 64 characters`)
    const description = field('description')
    if (!description || description.length > 1024) problems.push(`${path}: the description is ${description.length} characters (1 to 1024)`)
    if (text.split('\n').length > 500) problems.push(`${path}: over 500 lines`)
    for (const link of text.matchAll(/\]\((references\/[^)]+)\)/g)) {
      if (!existsSync(join(root, folder, name, link[1]))) problems.push(`${path}: links to a missing file, ${link[1]}`)
    }
  }
  return names
}

const cliSkills = checkSkills('skills')
const pluginSkills = checkSkills('plugins/lexika/skills', 'lexika')
if (cliSkills.join() !== pluginSkills.join()) problems.push('the plugin and the CLI skill sets differ in their skills')

const shared = 'lexika-generate/references/workflows.md'
if (read(`skills/${shared}`) !== read(`plugins/lexika/skills/${shared}`)) {
  problems.push(`${shared} differs between skills/ and plugins/lexika/skills/: copy the first over the second`)
}

for (const name of pluginSkills) {
  const text = read(`plugins/lexika/skills/${name}/SKILL.md`)
  if (/`lexika |npm install|allowed-tools/.test(text)) problems.push(`plugins/lexika/skills/${name}/SKILL.md names a shell command; the plugin's skills use the MCP tools only`)
}

const manifest = json('plugins/lexika/plugin.json')
const openai = manifest.extensions?.['com.openai'] ?? {}
const ui = openai.interface ?? {}
const limit = (label, value, max) => {
  if (typeof value !== 'string' || !value || value.length > max) problems.push(`plugin.json ${label}: ${value?.length ?? 'missing'} characters (1 to ${max})`)
}
limit('displayName', ui.displayName, 30)
limit('shortDescription', ui.shortDescription, 30)
limit('longDescription', ui.longDescription, 4000)
limit('description', manifest.description, 1024)
for (const key of ['websiteURL', 'supportURL', 'privacyPolicyURL', 'termsOfServiceURL']) {
  if (!/^https:\/\//.test(ui[key] ?? '')) problems.push(`plugin.json ${key} must be an https address`)
}
for (const prompt of ui.defaultPrompt ?? []) if (prompt.length > 128) problems.push(`plugin.json defaultPrompt over 128 characters: ${prompt}`)
if ((ui.defaultPrompt ?? []).length > 3) problems.push('plugin.json has more than three default prompts')
for (const key of ['composerIcon', 'logo']) {
  if (!ui[key] || !existsSync(join(root, 'plugins/lexika', ui[key]))) problems.push(`plugin.json ${key}: the file is missing`)
}
const cases = openai.review?.test_cases ?? {}
if ((cases.positive ?? []).length !== 5 || (cases.negative ?? []).length !== 3) problems.push('plugin.json needs exactly five positive and three negative test cases')
const pricing = /\b(pricing|price list|subscribe|upgrade|free trial|discount)\b/i
for (const text of [ui.shortDescription, ui.longDescription, manifest.description]) {
  if (pricing.test(text ?? '')) problems.push(`plugin.json listing text talks about plans or prices: "${String(text).slice(0, 60)}..."`)
}

for (const version of [manifest.version, json('.claude-plugin/plugin.json').version, json('.cursor-plugin/plugin.json').version]) {
  if (version !== read('VERSION').trim()) problems.push(`a manifest's version (${version}) is not VERSION (${read('VERSION').trim()})`)
}

if (problems.length) {
  console.error(problems.map(problem => `- ${problem}`).join('\n'))
  process.exit(1)
}
console.log(`ok: ${cliSkills.length} CLI skills, ${pluginSkills.length} plugin skills, the manifests and the plugin's listing texts`)
