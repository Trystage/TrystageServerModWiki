/**
 * Generate the Ranked Bedwars command reference page.
 *
 * Commands, aliases and their usage lines are parsed from the bot source
 * (`resource/TrystageRankedBedwars/commands/base_commands.py` and
 * `handlers/help_handler.py`), so the generated page never drifts from the
 * bot's own help text. The hand-written section notes and tips are defined
 * below.
 *
 * Run: node scripts/generate-ranked-commands.mjs
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const botDir = path.join(rootDir, 'resource', 'TrystageRankedBedwars')
const outFile = path.join(rootDir, 'docs', 'RankedBedwars', 'commands', 'reference', 'README.md')

const baseCommands = fs.readFileSync(path.join(botDir, 'commands', 'base_commands.py'), 'utf8')
const helpText = fs.readFileSync(path.join(botDir, 'handlers', 'help_handler.py'), 'utf8')
const mainPy = fs.readFileSync(path.join(botDir, 'main.py'), 'utf8')

/** Aliases the message dispatcher in main.py actually routes to a handler. */
const dispatchedAliases = new Set(
  [...mainPy.matchAll(/"([^"]*)":\s*handle_[A-Za-z0-9_]+/g)].map((m) => m[1]),
)
/** Predicate names called by main.py, e.g. `is_mute_command` -> `is_mute_command`. */
const isDispatched = (predicate) => new RegExp(`\\b${predicate}\\s*\\(`).test(mainPy)

/** Extract the alias tuples declared in base_commands.py, in declaration order. */
function readCommandGroups() {
  const groups = []
  const re = /_matches_command\(message_text,\s*([^)]*)\)/g
  let match
  while ((match = re.exec(baseCommands))) {
    const aliases = [...match[1].matchAll(/"([^"]+)"|'([^']+)'/g)].map((m) => m[1] ?? m[2])
    if (aliases.length) groups.push(aliases)
  }
  return groups
}

/** Extract the `=cmd ... - description` lines from the bot's help text. */
function readHelpEntries() {
  const blocks = helpText.match(/"""(?:[\s\S]*?)"""/g) ?? []
  const entries = []
  for (const block of blocks) {
    for (const rawLine of block.replace(/^"""|"""$/g, '').split(/\r?\n/)) {
      const line = rawLine.trim()
      const match = line.match(/^(=+[^\s]+|=\?)(\s[^\n]*?)?\s+-\s+(.*)$/)
      if (match) entries.push({ usage: match[1] + (match[2] ?? ''), desc: match[3] })
    }
  }
  return entries
}

const groups = readCommandGroups()
/** alias -> canonical command (first alias in its group) */
const canonicalOf = new Map()
for (const [first, ...rest] of groups) {
  canonicalOf.set(first, first)
  for (const alias of rest) canonicalOf.set(alias, first)
}

/**
 * Only commands that main.py actually routes to a handler are real commands.
 * `base_commands.py` also defines predicates that are no longer dispatched
 * (e.g. `=mute`), which must not be presented as usable commands.
 */
function predicateOf(commandList) {
  // The predicate function is named after the command's noun in
  // base_commands.py: scan the file for `def is_<name>_command` whose alias
  // tuple matches this command list.
  const predicate = [...baseCommands.matchAll(/def (is_[a-z_0-9]+_command)\([^)]*\):\s*\n\s*"""[^"]*"""\s*\n\s*return _matches_command\(message_text,\s*([^)]*)\)/g)].find(
    (m) => {
      const aliases = [...m[2].matchAll(/"([^"]+)"|'([^']+)'/g)].map((x) => x[1] ?? x[2])
      return aliases.join(',') === commandList.join(',')
    },
  )
  return predicate?.[1]
}
const isActive = (commandList) => {
  const predicate = predicateOf(commandList)
  if (!predicate) return false
  if (isDispatched(predicate)) return true
  // Dispatched through the explicit handler dictionaries (`=ban`, `=game`, ...).
  return commandList.some((alias) => dispatchedAliases.has(alias))
}

const help = readHelpEntries()
/** canonical command -> its help entry (first entry whose token belongs to the group) */
const helpByCanonical = new Map()
for (const entry of help) {
  const token = entry.usage.split(/\s+/)[0]
  const canonical = canonicalOf.get(token) ?? token
  if (!helpByCanonical.has(canonical)) helpByCanonical.set(canonical, entry)
}

/**
 * Sections mirror the bot's help message order. Each entry is either a usage
 * string (looked up in the bot help text) or `{ usage, desc }` when the wiki
 * needs an extra note the bot help does not carry.
 */
const SECTIONS = [
  {
    text: '注册与排队',
    en: 'REGISTRATION & QUEUE',
    note: '仅专用群可用；需要已注册、满足队列门槛且没有进行中的对局。',
    entries: [
      { usage: '=reg <IGN>', desc: '注册账号；需先在 Minecraft 内绑定 QQ，机器人会核对 IGN 与所绑定的 QQ；仅专用群可用，已有档案无需重复注册。' },
      { usage: '=join [0|300|600]' },
      { usage: '=leave' },
      { usage: '=queuestats [0|300|600|#比赛ID]', desc: '查看队列或指定对局的状态；不带参数时查看自己所在的队列或对局。' },
    ],
  },
  {
    text: '对局内',
    en: 'IN MATCH',
    note: '以下指令仅在已开始的比赛（或对局阶段）中使用；提交、投票在比赛开始后、结算锁定前有效，void 投票期间暂停。',
    entries: [
      { usage: '=pick <玩家1> [玩家2]', desc: '选人；仅限当前轮次的队长使用，第 1 轮选 1 人，第 2、3 轮各选 2 人；只能选择本局待选成员，不能重复选择。' },
      { usage: '=submit <胜方成员>', desc: '提交获胜方；参数必须是本局成员，系统据此判断红队或绿队获胜。' },
      { usage: '=upload <图片>', desc: '上传本局战绩截图；需为本地可读取的图片文件或有效的 `CQ:image` 图片引用。' },
      { usage: '=mvp [玩家]', desc: '为 MVP 投票；不带参数查看票况。每人一票、可改票、允许自投；至少 5 位不同成员参与且最高票唯一时确定，平票需继续投票或改票。' },
      { usage: '=confirm', desc: '确认比赛结果；需胜方、截图与有效 MVP 齐全；5 名成员确认或 3 分钟自动确认；每名成员只能确认一次，修改胜方、截图或实际改票会清空旧确认。' },
      { usage: '=void <原因>', desc: '发起作废投票；发起人自动计入 1 票；5 票通过后本局不计分，3 分钟内未通过自动取消；只能对未结束、未锁定的对局发起。' },
      { usage: '=vote' },
    ],
  },
  {
    text: '查询与规则',
    en: 'QUERIES & RULES',
    entries: [
      { usage: '=info [玩家]', desc: '查询战绩；省略玩家时查看自己。' },
      { usage: '=lb [elo|wins|games|mvps|wlr] [页码]', desc: '查看全服排行榜；每页 10 人，最多 50 页；`wlr` 为零负场时按胜场显示。' },
      { usage: '=game #比赛ID', desc: '查看指定历史比赛的详情。' },
      { usage: '=games [玩家] [页码]', desc: '查看历史比赛记录；指定玩家时查看该玩家的历史，每页 10 条，例如 `=games 2` 查看全局第 2 页。' },
      { usage: '=rules', desc: '查看游戏规则与流程。' },
      { usage: '=season' },
      { usage: '=elo', desc: '查看当前计分配置、MVP 奖励、段位区间与队列门槛。' },
      { usage: '=?', desc: '查看帮助。' },
    ],
  },
  {
    text: '反馈与举报',
    en: 'FEEDBACK',
    entries: [
      { usage: '=feedback <内容>', desc: '提交反馈；每次反馈后冷却 20 分钟。' },
      { usage: '=report <玩家> <原因>' },
    ],
  },
  {
    text: '管理员指令',
    en: 'ADMIN',
    note: '以下指令需要管理员权限，部分仅限专用群（`modify`、`freg`、`forcejoin`）。',
    entries: [
      { usage: '=announce <内容>' },
      { usage: '=modify <wins|losses|elo|games|skin> <玩家> <值>' },
      { usage: '=freg <QQ/@用户> <IGN> <UUID> [昵称]' },
      { usage: '=forcejoin [玩家] [0|300|600]' },
      { usage: '=fjoin list <玩家1> <玩家2> ... [0|300|600]', desc: '批量强制入队；集满 8 人后自动创建比赛。' },
      { usage: '=forcepick [#ID] <玩家1> [玩家2]' },
      { usage: '=fp [#ID] team <red|green> <玩家1> [玩家2]', desc: '为当前轮次的指定队伍选择队员。' },
      { usage: '=fp [#ID] leader <red|green> <玩家>', desc: '在首轮选人前为指定队伍指定队长。' },
      { usage: '=fvoid [#比赛ID]' },
      { usage: '=rollback #比赛ID <原因>' },
      { usage: '=ban <玩家> <30m|2h|7d|permanent> <原因>' },
      { usage: '=unban <玩家> <原因>' },
      { usage: '=strike <玩家> <原因> / =unstrike <玩家> <原因>' },
      { usage: '=punishments <玩家>' },
    ],
  },
]

/** Resolve an entry to its canonical command, display usage, aliases and description. */
function resolve(entry) {
  const token = entry.usage.split(/\s+/)[0]
  const command = canonicalOf.get(token) ?? token
  const group = groups.find((g) => canonicalOf.get(g[0]) === command) ?? []
  const botEntry =
    (entry.usage.includes(' ') ? help.find((item) => item.usage === entry.usage) : undefined) ??
    helpByCanonical.get(command)
  // A compound entry (`=strike ... / =unstrike ...`) is written by the wiki
  // as-is and has no separate alias list.
  if (entry.usage.includes(' / ')) {
    return { command, usage: entry.usage, aliases: [], desc: entry.desc ?? botEntry?.desc ?? '' }
  }
  // When the wiki entry uses a command form that is not in the bot's alias
  // group (e.g. `=forcejoin` vs the bot's `=fjoin`), keep the wiki's spelling
  // and do not show other forms as aliases.
  const inBotGroup = group.includes(token)
  if (!inBotGroup) {
    return { command, usage: entry.usage, aliases: [], desc: entry.desc ?? botEntry?.desc ?? '' }
  }
  // The heading keeps the wiki's preferred long form (`=reg`), and arguments
  // come from the bot's help line when it exists (`=r <IGN>` -> `=reg <IGN>`).
  const botUsage = botEntry?.usage ?? entry.usage
  const botToken = botUsage.split(/\s+/)[0]
  const botArgs = botUsage.slice(botToken.length).replace(/\s*\|\s*=[^\s|]+/g, '').trim()
  const usage = token + (botArgs ? ' ' + botArgs : '')
  const aliases = group.filter((alias) => alias !== token)
  const desc = entry.desc ?? botEntry?.desc ?? ''
  return { command, usage, aliases, desc }
}

const lines = []
const push = (...chunks) => lines.push(...chunks)

push('---')
push('title: 指令参考')
push('kicker: 参考')
push('description: 排位起床战争 QQ 群机器人的完整指令说明，按注册排队、对局内、查询规则、反馈举报与管理员分组，包含参数与使用条件。')
push('---')
push('')
push('本页是排位起床战争 QQ 群机器人指令的完整说明。指令全部以 `=` 开头，在 Ranked Bedwars 专用群中发送；需要管理员权限的指令在 [管理员指令](#管理员指令-admin) 中单列。速查表见 [指令列表](../)。')
push('')
push('> 本页的指令、别名与帮助文本由 `scripts/generate-ranked-commands.mjs` 从机器人源码自动生成；其余为补充说明。修改指令或帮助后请重新运行脚本。')
push('')
push('## 参数约定')
push('')
push('- **玩家参数**：支持 QQ 号、`@玩家` 或游戏 IGN（大小写不敏感）。纯数字优先视为 QQ 号；IGN 重名时需改用 QQ 或 @ 指定。')
push('- **队列类型**：`0`、`300`、`600`，分别对应 0+、300+、600+ 三档队列；省略时按玩家 ELO 自动选择（0–299 → 0+，300–599 → 300+，600 以上 → 600+）。')
push('- **比赛 ID**：带 `#` 前缀，例如 `=game #12`、`=qs #3`。')
push('- **时长**：`m` = 分钟、`h` = 小时、`d` = 天，`permanent` 表示永久封禁。')
push('')

let written = 0
const listed = new Set()
for (const section of SECTIONS) {
  push(`## ${section.text}${section.en ? ` (${section.en})` : ''}`)
  push('')
  if (section.note) {
    push(section.note)
    push('')
  }
  for (const entry of section.entries) {
    const { command, usage, aliases, desc } = resolve(entry)
    listed.add(command)
    written += 1
    push(`### \`${usage}\``)
    push('')
    if (desc) push(desc)
    // A variant entry (`=fjoin list ...`) shares the base command's aliases,
    // so only the first entry for a command lists them.
    if (aliases.length && !listed.has(command + ':aliases')) {
      push(`- 别名：${aliases.map((a) => `\`${a}\``).join('、')}`)
      listed.add(command + ':aliases')
    }
    push('')
  }
}

const missing = [...canonicalOf.values()].filter(
  (command, index, all) =>
    all.indexOf(command) === index &&
    !listed.has(command) &&
    isActive(groups.find((g) => g[0] === command) ?? [command]),
)
if (missing.length) {
  push('## 其他指令')
  push('')
  for (const command of missing) {
    const aliases = (groups.find((g) => g[0] === command) ?? []).slice(1)
    push(`- \`${command}\`${aliases.length ? `（别名 ${aliases.map((a) => `\`${a}\``).join('、')}）` : ''}`)
  }
  push('')
}

push('## 使用提示')
push('')
push('- 注册、排队与管理类指令需要在 Ranked Bedwars 专用群中使用；`=r` / `=reg` 只能专用群注册。')
push('- `=j` 省略队列类型时按 ELO 自动选择队列；300+ 需要 ELO ≥ 300，600+ 需要 ELO ≥ 600。')
push('- `=p` 仅限当前轮次的队长使用：第 1 轮选 1 人，第 2、3 轮各选 2 人；不能选择待选名单之外的玩家。')
push('- 截图需为本地可读取的图片文件或有效的 `CQ:image` 图片引用。')
push('- MVP：每人一票、可改票、允许自投；至少 5 位不同成员参与且最高票唯一时确定。')
push('- `=confirm` 需要胜方、截图与有效 MVP 齐全；5 人确认或 3 分钟自动确认；修改胜方、截图或实际改票会清空旧确认。')
push('- 排行榜 `=lb` 每页 10 人，最多 50 页；`wlr` 为零负场时按胜场显示。')
push('- 反馈 `=feedback` 每次后冷却 20 分钟；处罚不会自动作废进行中的比赛，解除封禁不会清除警告。')
push('')
push('> 数值以机器人当前输出为准；如与本页或机器人回复不一致，请以机器人当前输出为准。')
push('')

while (lines.length && lines[lines.length - 1] === '') lines.pop()
lines.push('')

fs.mkdirSync(path.dirname(outFile), { recursive: true })
fs.writeFileSync(outFile, lines.join('\n'), 'utf8')
console.log(`wrote ${path.relative(rootDir, outFile)} (${written} command entries)`)
