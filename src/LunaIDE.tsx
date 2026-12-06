import { useEffect, useState, type ReactNode } from "react"
import { ArrowLeft, ArrowUpRight, Check, Copy, Moon } from "lucide-react"
import { motion, MotionConfig } from "motion/react"

import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern"
import { AuroraText } from "@/components/ui/aurora-text"
import { BlurFade } from "@/components/ui/blur-fade"
import { BorderBeam } from "@/components/ui/border-beam"
import { MagicCard } from "@/components/ui/magic-card"
import { ScrollProgress } from "@/components/ui/scroll-progress"
import { TextAnimate } from "@/components/ui/text-animate"

// The LunaIDE project page, served at /lunaide. Copy and screenshots come from the LunaIDE repo's
// README (docs/media there, copied to public/lunaide here); keep the two in step.
const REPO = "https://github.com/AustinBarikdar/LunaIDE"
const VIOLET = "#8b7cf6"
const PINK = "#f0a6ca"
const ext = { target: "_blank", rel: "noreferrer" }
const RUN = `git clone ${REPO}.git\ncd LunaIDE\nnpm install\nnpm run dev`

const nav = [
  ["#team", "Team"],
  ["#explain", "Explain"],
  ["#follow", "Timeline"],
  ["#ship", "Git"],
  ["#workbench", "Workbench"],
  ["#run", "Run it"],
]

// Screenshot in a window frame. All shots are 1800x1157; the GIFs are the same ratio.
function Shot({ src, alt, beam = false }: { src: string; alt: string; beam?: boolean }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 shadow-2xl shadow-black">
      <img src={`/lunaide/${src}`} alt={alt} width={1800} height={1157} loading="lazy" className="block h-auto w-full" />
      {beam && <BorderBeam size={180} duration={9} colorFrom={VIOLET} colorTo={PINK} />}
    </div>
  )
}

function Feature({ id, kicker, title, children, shots }: { id: string; kicker: string; title: string; children: ReactNode; shots: [string, string][] }) {
  return (
    <section id={id} className="mx-auto w-full max-w-5xl scroll-mt-20 px-6 py-16 sm:py-20">
      <BlurFade inView>
        <p className="font-mono text-xs font-bold tracking-widest text-[#8b7cf6] uppercase">{kicker}</p>
      </BlurFade>
      <TextAnimate as="h2" by="word" animation="blurInUp" startOnView once className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
        {title}
      </TextAnimate>
      <BlurFade inView delay={0.1}>
        <p className="mt-4 max-w-3xl text-lg text-neutral-400">{children}</p>
      </BlurFade>
      <div className="mt-10 space-y-6">
        {shots.map(([src, alt], i) => (
          <BlurFade key={src} inView delay={0.15 + 0.1 * i}>
            <Shot src={src} alt={alt} />
          </BlurFade>
        ))}
      </div>
    </section>
  )
}

const flow = [
  ["Write the job once", "Name your agent terminals, pick which one plans and which ones code."],
  ["The planner splits it", "It searches the shared memory, breaks the job into tasks and delegates each one through Luna."],
  ["Coders start straight away", "Every coder gets its task in its inbox, does the work and reports back."],
  ["You read the why", "Each agent posts a summary with a note for every line it added or removed."],
]

const extras: [string, string, string][] = [
  ["A local MCP hub", "Every agent talks through one server on your machine: delegation, messages between agents and shared memory.", "10 tools"],
  ["Memory you can open", "Summaries, inbox messages and notes are written as markdown. Point the vault at Obsidian and you get graph and search for free.", "markdown vault"],
  ["Two ways to work", "Agent view docks terminals side by side in named workspaces. IDE view adds files, the editor and a problems list.", "agent · ide"],
  ["Paths are links", "⌘-click a file path in terminal output and it opens in the editor, at the line and column the output printed.", "src/main/git.ts:12:5"],
  ["Agents keep running", "Terminals belong to Luna, not to a view. Switch views or workspaces and every agent carries on.", "terminals"],
  ["Light or dark", "Follow the system or pick one. The editor and the terminals change with it.", "appearance"],
]

function RunBox() {
  const [copied, setCopied] = useState(false)
  const copy = () =>
    navigator.clipboard.writeText(RUN).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    })
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 text-left">
      <div className="flex items-start gap-3 p-5">
        <pre className="flex-1 overflow-x-auto font-mono text-[13px] leading-relaxed text-neutral-200">{RUN}</pre>
        <button
          onClick={copy}
          aria-label="Copy commands"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-neutral-300 transition-colors hover:bg-white/10"
        >
          {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <BorderBeam size={120} duration={9} colorFrom={VIOLET} colorTo={PINK} />
    </div>
  )
}

export default function LunaIDE() {
  useEffect(() => {
    document.title = "Luna — an IDE where your coding agents work as a team"
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative overflow-x-clip">
        <ScrollProgress className="z-60 h-0.5 from-[#8b7cf6] via-[#f0a6ca] to-[#9db4ff]" />

        <nav className="sticky top-0 z-50 border-b border-white/10 bg-black/70 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-6 text-sm">
            <a href="#top" className="flex items-center gap-2 font-semibold text-white">
              <span className="flex size-6 items-center justify-center rounded-md bg-linear-to-br from-[#a595ff] to-[#6c5ce7]">
                <Moon className="size-3.5" />
              </span>
              Luna
            </a>
            <div className="ml-auto hidden items-center gap-5 text-neutral-400 md:flex">
              {nav.map(([href, label]) => (
                <a key={href} href={href} className="transition-colors hover:text-white">
                  {label}
                </a>
              ))}
            </div>
            <a href={REPO} {...ext} className="ml-auto rounded-full border border-white/15 px-3.5 py-1.5 text-white transition-colors hover:bg-white/10 md:ml-0">
              GitHub
            </a>
          </div>
        </nav>

        {/* Hero */}
        <header id="top" className="relative">
          <div className="pointer-events-none absolute inset-0 mask-[radial-gradient(55%_50%_at_50%_25%,black,transparent)]" aria-hidden="true">
            <AnimatedGridPattern numSquares={30} maxOpacity={0.12} duration={3} className="fill-[#8b7cf6]/30 stroke-white/10" />
          </div>
          <div className="relative mx-auto max-w-5xl px-6 pt-20 pb-10 text-center sm:pt-28">
            <BlurFade>
              <motion.span
                className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-linear-to-br from-[#a595ff] to-[#6c5ce7] text-white shadow-[0_0_60px_rgba(139,124,246,0.45)]"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              >
                <Moon className="size-9" />
              </motion.span>
            </BlurFade>
            <h1 className="mt-8 text-4xl leading-[1.05] font-semibold tracking-tighter text-white sm:text-7xl">
              {/* startOnView: the plain mount animation never starts when this lazy page resolves from Suspense */}
              <TextAnimate as="span" by="word" animation="blurInUp" delay={0.15} startOnView once className="block">
                Your coding agents,
              </TextAnimate>
              <BlurFade delay={0.55}>
                working as a{" "}
                <AuroraText colors={[VIOLET, PINK, "#9db4ff", VIOLET]} speed={0.8}>
                  team
                </AuroraText>
                .
              </BlurFade>
            </h1>
            <BlurFade delay={0.7}>
              <p className="mx-auto mt-6 max-w-2xl text-lg text-neutral-400">
                Luna is a desktop IDE built around the CLI agents you already pay for. Claude Code and Codex run in its
                terminals; Luna gives them one job, a way to talk to each other, a shared memory, and explains every change
                on the code itself.
              </p>
            </BlurFade>
            <BlurFade delay={0.85} className="mt-9 flex flex-wrap justify-center gap-3 text-sm">
              <a href={REPO} {...ext} className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 font-medium text-black transition-opacity hover:opacity-85">
                View on GitHub <ArrowUpRight className="size-4" />
              </a>
              <a href="#run" className="rounded-full border border-white/15 px-5 py-2.5 text-white transition-colors hover:bg-white/10">
                Run it locally
              </a>
            </BlurFade>
            <BlurFade delay={1} className="mt-14">
              <Shot src="team.webp" alt="Luna in agent view: the team prompt on the left, three agent terminals docked on the right" beam />
            </BlurFade>
          </div>
        </header>

        {/* How a job flows */}
        <section id="team" className="mx-auto w-full max-w-5xl scroll-mt-20 px-6 py-16">
          <TextAnimate as="h2" by="word" animation="blurInUp" startOnView once className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Give a team of agents one job
          </TextAnimate>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {flow.map(([head, body], i) => (
              <BlurFade key={head} inView delay={0.08 * i}>
                <li className="h-full rounded-2xl border border-white/10 bg-white/3 p-5">
                  <span className="flex size-7 items-center justify-center rounded-full bg-[#8b7cf6]/20 font-mono text-xs font-bold text-[#b9aeff]">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-semibold text-white">{head}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-400">{body}</p>
                </li>
              </BlurFade>
            ))}
          </ol>
        </section>

        <Feature
          id="explain"
          kicker="Explain on code"
          title="See what they did, on the code"
          shots={[
            ["flow.gif", "Clicking Explain on code opens the file with the diff and the notes as bubbles, then the step bar walks through the change across files"],
            ["explain.webp", "A file open with the diff highlighted and an agent's notes drawn as bubbles under the lines"],
          ]}
        >
          A good summary carries the reason behind each line, in the order the change flows. Explain on code opens the file
          with the diff highlighted and every note drawn under the line it explains; a step bar walks you from the first
          line to the last, across files.
        </Feature>

        <Feature id="follow" kicker="Timeline" title="Follow the conversation" shots={[["chat.webp", "The Team view showing the exchange between agents as a chat"]]}>
          Everything that goes through the hub is logged: summaries, tasks, messages between agents and your own notes.
          Drop a note into one agent's inbox to change course mid-job without interrupting the run.
        </Feature>

        <Feature id="ship" kicker="Source control" title="Ship it from the same window" shots={[["git-history.webp", "The Source control view with a commit history graph and a commit's diff"]]}>
          Branch, changes, a commit box, and a history graph that shows which commits are still only on your machine. With
          no remote yet, Luna creates the GitHub repository for you through the GitHub CLI.
        </Feature>

        <Feature
          id="workbench"
          kicker="Workbench"
          title="Make the workbench yours"
          shots={[
            ["panes.gif", "Dragging the side panel into the empty slot right of the editor, then folding the terminals away and bringing them back"],
            ["light.webp", "Luna in light mode, IDE view"],
          ]}
        >
          Five slots hold the side panel, the editor, the terminals, the problems list and whatever you want beside the
          editor. Drag a pane onto another slot to swap them, fold any pane into a strip, or tear a view off into its own
          window.
        </Feature>

        {/* Under the hood */}
        <section className="mx-auto w-full max-w-5xl px-6 py-16 sm:py-20">
          <TextAnimate as="h2" by="word" animation="blurInUp" startOnView once className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            What Luna adds
          </TextAnimate>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {extras.map(([title, body, tag], i) => (
              <BlurFade key={title} inView delay={0.06 * i} className="transition-transform duration-300 hover:-translate-y-1.5">
                <MagicCard className="h-full rounded-2xl" gradientFrom={VIOLET} gradientTo={PINK} gradientColor="#171717">
                  <div className="flex h-full flex-col p-6">
                    <h3 className="text-xl font-semibold tracking-tight text-white">{title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-neutral-400">{body}</p>
                    <p className="mt-auto pt-6 font-mono text-xs text-neutral-500">{tag}</p>
                  </div>
                </MagicCard>
              </BlurFade>
            ))}
          </div>
        </section>

        {/* Run */}
        <section id="run" className="mx-auto w-full max-w-3xl scroll-mt-20 px-6 py-16 text-center sm:py-20">
          <TextAnimate as="h2" by="word" animation="blurInUp" startOnView once className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Run it locally
          </TextAnimate>
          <BlurFade inView delay={0.1}>
            <p className="mt-4 text-lg text-neutral-400">
              Luna runs from source for now. You need Node.js, plus Claude Code or Codex on your PATH for the agents.
            </p>
          </BlurFade>
          <BlurFade inView delay={0.2} className="mt-8">
            <RunBox />
          </BlurFade>
        </section>

        <footer className="border-t border-white/10">
          <div className="mx-auto max-w-5xl space-y-4 px-6 py-10 text-sm text-neutral-500">
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-neutral-300">
              <a href="/" className="inline-flex items-center gap-1.5 hover:text-white">
                <ArrowLeft className="size-3.5" /> Austin Barikdar
              </a>
              <a href={REPO} {...ext} className="hover:text-white">GitHub</a>
              <a href={`${REPO}#readme`} {...ext} className="hover:text-white">Documentation</a>
              <a href={`${REPO}/issues`} {...ext} className="hover:text-white">Report a bug</a>
            </div>
            <p>Built with Electron, React, CodeMirror and xterm.js. Luna is an independent project, not affiliated with Anthropic or OpenAI.</p>
          </div>
        </footer>
      </main>
    </MotionConfig>
  )
}
