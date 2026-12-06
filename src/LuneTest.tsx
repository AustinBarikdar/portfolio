import { useEffect, useState, type ReactNode } from "react"
import { ArrowLeft, Check, Copy, TriangleAlert } from "lucide-react"
import { motion, MotionConfig } from "motion/react"

import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern"
import { AuroraText } from "@/components/ui/aurora-text"
import { BlurFade } from "@/components/ui/blur-fade"
import { BorderBeam } from "@/components/ui/border-beam"
import { MagicCard } from "@/components/ui/magic-card"
import { NumberTicker } from "@/components/ui/number-ticker"
import { ScrollProgress } from "@/components/ui/scroll-progress"
import { TextAnimate } from "@/components/ui/text-animate"
import * as code from "@/lunetest-code"

// The LuneTest project page, served at /lunetest. Content comes from the project's old
// GitHub Pages site (docs/index.html in the LuneTest repo); keep the two in step if that one stays up.
const REPO = "https://github.com/AustinBarikdar/LuneTest"
const MOON = "#f4e9c1"
const ext = { target: "_blank", rel: "noreferrer" }

type OS = "unix" | "win"

function C({ children }: { children: ReactNode }) {
  return <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.85em] text-neutral-200">{children}</code>
}

function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} {...ext} className="text-[#9db4ff] underline-offset-4 hover:underline">
      {children}
    </a>
  )
}

function Section({ id, title, sub, children }: { id?: string; title: string; sub: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto w-full max-w-5xl scroll-mt-20 px-6 py-20 sm:py-24">
      <TextAnimate
        as="h2"
        by="word"
        animation="blurInUp"
        startOnView
        once
        className="text-3xl font-semibold tracking-tight text-white sm:text-4xl"
      >
        {title}
      </TextAnimate>
      <BlurFade inView delay={0.1}>
        <p className="mt-4 max-w-3xl text-lg text-neutral-400">{sub}</p>
      </BlurFade>
      <div className="mt-10">{children}</div>
    </section>
  )
}

function Code({ html, className = "" }: { html: string; className?: string }) {
  return (
    <pre
      className={`lt-code overflow-x-auto rounded-2xl border border-white/10 bg-neutral-950 p-5 font-mono text-[13px] leading-relaxed text-neutral-300 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

// Install command with OS tabs. One choice switches every command box on the page.
function Command({ os, setOs, unix, win, note }: { os: OS; setOs: (os: OS) => void; unix: string; win: string; note?: string }) {
  const [copied, setCopied] = useState(false)
  const text = os === "unix" ? unix : win
  const copy = () =>
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    })
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 text-left">
      <div role="tablist" className="flex items-center gap-1 border-b border-white/10 px-2 pt-2">
        {(["unix", "win"] as const).map((o) => (
          <button
            key={o}
            role="tab"
            aria-selected={os === o}
            onClick={() => setOs(o)}
            className={`rounded-t-lg px-3 py-2 text-sm transition-colors ${os === o ? "bg-white/10 text-white" : "text-neutral-500 hover:text-neutral-300"}`}
          >
            {o === "unix" ? "macOS / Linux" : "Windows PowerShell"}
          </button>
        ))}
        {note && <span className="ml-auto hidden pr-3 text-xs text-neutral-500 sm:block">{note}</span>}
      </div>
      <div className="flex items-start gap-3 p-4">
        <pre className="flex-1 overflow-x-auto font-mono text-[13px] leading-relaxed text-neutral-200">{text}</pre>
        <button
          onClick={copy}
          aria-label="Copy command"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-neutral-300 transition-colors hover:bg-white/10"
        >
          {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  )
}

// Example run that prints line by line when it scrolls into view.
function Terminal() {
  return (
    <div
      aria-label="Example output of lune run test"
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 text-left shadow-2xl shadow-black"
    >
      <div className="flex gap-2 border-b border-white/10 p-4">
        {[0, 1, 2].map((i) => (
          <i key={i} className="size-2.5 rounded-full bg-white/15" />
        ))}
      </div>
      <motion.pre
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
        transition={{ staggerChildren: 0.22, delayChildren: 0.4 }}
        className="lt-code overflow-x-auto p-5 font-mono text-[13px] leading-relaxed text-neutral-300"
      >
        {code.terminal.map((line, i) => (
          <motion.div
            key={i}
            variants={{ hidden: { opacity: 0, y: -4 }, show: { opacity: 1, y: 0 } }}
            dangerouslySetInnerHTML={{ __html: line || "&nbsp;" }}
          />
        ))}
      </motion.pre>
      <BorderBeam size={140} duration={9} colorFrom={MOON} colorTo="#4ade80" />
    </div>
  )
}

function Card({ tag, tagColor, title, where, children, delay }: { tag?: string; tagColor?: string; title: string; where: string; children: ReactNode; delay: number }) {
  return (
    <BlurFade inView delay={delay} className="transition-transform duration-300 hover:-translate-y-1.5">
      <MagicCard className="h-full rounded-2xl" gradientFrom={MOON} gradientTo="#4ade80" gradientColor="#171717">
        <div className="flex h-full flex-col p-6">
          {tag && (
            <span className="mb-4 font-mono text-xs font-bold tracking-widest" style={{ color: tagColor }}>
              {tag}
            </span>
          )}
          <h3 className="text-xl font-semibold tracking-tight text-white">{title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400">{children}</p>
          <p className="mt-auto pt-6 font-mono text-xs text-neutral-500">{where}</p>
        </div>
      </MagicCard>
    </BlurFade>
  )
}

function Ticks({ items }: { items: [string, ReactNode][] }) {
  return (
    <ul className="space-y-4">
      {items.map(([head, body], i) => (
        <BlurFade key={head} inView delay={0.08 * i}>
          <li className="flex gap-3 text-sm leading-relaxed text-neutral-400">
            <Check className="mt-0.5 size-4 shrink-0 text-emerald-400" />
            <span>
              <b className="font-medium text-white">{head}</b> {body}
            </span>
          </li>
        </BlurFade>
      ))}
    </ul>
  )
}

const flow = [
  ["Build", "Rojo builds your project with the test runtime and specs injected. Your own project file is untouched."],
  ["Try in Lune", "Server and shared specs run as a simulated server, client specs as a simulated client."],
  ["Fall back", "A spec with any failure is rerun in Studio (or the cloud). That result is final, so Lune can't cause a false failure. The --why flag prints what sent each one there."],
  ["Remember", "Specs that needed Studio skip the Lune attempt next time. Editing a spec retries it."],
]

const nav = [
  ["#modes", "Test kinds"],
  ["#write", "Writing tests"],
  ["#network", "Network"],
  ["#datastores", "DataStores"],
  ["#ci", "CI/CD"],
  ["#agents", "AI agents"],
]

export default function LuneTest() {
  const [os, setOs] = useState<OS>(() => (/Win/i.test(navigator.userAgent) ? "win" : "unix"))
  useEffect(() => {
    document.title = "LuneTest — test your Roblox game from the terminal"
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative overflow-x-clip">
        <ScrollProgress className="z-60 h-0.5 from-[#f4e9c1] via-[#4ade80] to-[#9db4ff]" />

        <nav className="sticky top-0 z-50 border-b border-white/10 bg-black/70 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-6 text-sm">
            <a href="#top" className="flex items-center gap-2 font-semibold text-white">
              <img src="/lunetest-logo.svg" alt="" className="size-6" /> LuneTest
            </a>
            <div className="ml-auto hidden items-center gap-5 text-neutral-400 md:flex">
              {nav.map(([href, label]) => (
                <a key={href} href={href} className="transition-colors hover:text-white">
                  {label}
                </a>
              ))}
              <a href="/lunetest/docs" className="text-white transition-colors hover:text-[#f4e9c1]">
                Docs
              </a>
            </div>
            <a href={REPO} {...ext} className="ml-auto rounded-full border border-white/15 px-3.5 py-1.5 text-white transition-colors hover:bg-white/10 md:ml-0">
              GitHub
            </a>
          </div>
        </nav>

        <p role="note" className="border-b border-amber-400/20 bg-amber-400/10 px-6 py-2.5 text-center text-sm text-neutral-300">
          <b className="text-amber-300">Still in development.</b> Expect bugs and changes between versions. Found one?{" "}
          <A href={`${REPO}/issues/new/choose`}>Report it</A>.
        </p>

        {/* Hero */}
        <header id="top" className="relative">
          <div
            className="pointer-events-none absolute inset-0 mask-[radial-gradient(55%_50%_at_50%_30%,black,transparent)]"
            aria-hidden="true"
          >
            <AnimatedGridPattern numSquares={30} maxOpacity={0.12} duration={3} className="fill-[#f4e9c1]/30 stroke-white/10" />
          </div>
          <div className="relative mx-auto max-w-5xl px-6 pt-20 pb-10 text-center sm:pt-28">
            <BlurFade>
              <motion.img
                src="/lunetest-logo.svg"
                alt="LuneTest logo"
                className="mx-auto size-20 drop-shadow-[0_0_40px_rgba(244,233,193,0.25)]"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              />
            </BlurFade>
            <h1 className="mt-8 text-4xl leading-[1.05] font-semibold tracking-tighter text-white sm:text-7xl">
              {/* startOnView: the plain mount animation never starts when this lazy page resolves from Suspense */}
              <TextAnimate as="span" by="word" animation="blurInUp" delay={0.15} startOnView once className="block">
                Test your Roblox game
              </TextAnimate>
              <BlurFade delay={0.55}>
                from the{" "}
                <AuroraText colors={[MOON, "#4ade80", "#9db4ff", MOON]} speed={0.8}>
                  terminal
                </AuroraText>
                .
              </BlurFade>
            </h1>
            <BlurFade delay={0.7}>
              <p className="mx-auto mt-6 max-w-2xl text-lg text-neutral-400">
                One command runs your specs. Plain logic finishes in milliseconds without opening Studio, and tests that need
                the real engine run in Studio or on Roblox's own servers.
              </p>
            </BlurFade>
            <BlurFade delay={0.85} className="mx-auto mt-10 max-w-3xl">
              <Command
                os={os}
                setOs={setOs}
                note="run in your Rojo project folder"
                unix="curl -fsSL https://raw.githubusercontent.com/AustinBarikdar/LuneTest/main/install.luau | lune run -"
                win={`cmd /c "curl -fsSL https://raw.githubusercontent.com/AustinBarikdar/LuneTest/main/install.luau | lune run -"`}
              />
              <p className="mt-4 text-sm text-neutral-500">
                Then it's just <C>lune run test</C>. Needs <A href="https://rojo.space">Rojo</A>,{" "}
                <A href="https://lune-org.github.io/docs">Lune</A> and <A href="https://wally.run">Wally</A>.
              </p>
            </BlurFade>
            <BlurFade delay={1} className="mx-auto mt-12 max-w-3xl">
              <Terminal />
            </BlurFade>

            {/* Figures from the unit-test section below. */}
            <dl className="mx-auto mt-14 grid max-w-3xl grid-cols-3 gap-4">
              {[
                { value: 6000, unit: "", label: "unit tests in one run" },
                { value: 0.2, unit: "s", label: "to run them, about", places: 1 },
                { value: 3, unit: "", label: "places a test can run" },
              ].map(({ value, unit, label, places }) => (
                <BlurFade key={label} inView>
                  <dd className="text-3xl font-semibold tracking-tight text-white tabular-nums sm:text-5xl">
                    <NumberTicker value={value} decimalPlaces={places ?? 0} className="text-white" />
                    {unit}
                  </dd>
                  <dt className="mt-2 text-xs text-neutral-500 sm:text-sm">{label}</dt>
                </BlurFade>
              ))}
            </dl>
          </div>
        </header>

        <Section
          id="modes"
          title="Three places a test can run"
          sub="You decide by which folder a spec lives in. LuneTest picks the fastest place that can actually run it."
        >
          <div className="grid gap-4 md:grid-cols-3">
            <Card delay={0} tag="UNIT" tagColor="#4ade80" title="Inside Lune" where="tests/unit/ · lune run test unit">
              Runs against your Rojo-built place without Studio. 6,000 tests take about 0.2 seconds. For functions, data,
              state, and client ↔ server messaging.
            </Card>
            <Card delay={0.08} tag="E2E" tagColor="#9db4ff" title="Real Roblox Studio" where="tests/e2e/{server,client,shared}/ · lune run test e2e">
              A real server and a real client with a character. Studio starts in the background, runs the specs, and closes
              itself.
            </Card>
            <Card delay={0.16} tag="CLOUD" tagColor={MOON} title="Roblox's servers" where="lune run test --cloud">
              Server and shared specs run in an Open Cloud task, so they work in CI where there is no Studio. Your place is
              never changed.
            </Card>
          </div>
        </Section>

        <Section
          title="Lune first, Studio only when needed"
          sub="Many specs written for Studio pass in Lune too, so every e2e spec is tried there first. LuneTest fills in the parts of the engine that are plain bookkeeping, such as a player with a PlayerGui and Backpack, BindableEvents, TweenInfo and place ids, each checked against real Studio. Physics, input and layout are left to Studio, which opens only for the specs that need it."
        >
          <ol className="relative grid gap-4 md:grid-cols-4">
            {flow.map(([head, body], i) => (
              <BlurFade key={head} inView delay={0.12 * i}>
                <li className="h-full rounded-2xl border border-white/10 bg-neutral-950 p-5">
                  <span className="font-mono text-xs text-neutral-500">0{i + 1}</span>
                  <b className="mt-2 block font-medium text-white">{head}</b>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-400">{body}</p>
                </li>
              </BlurFade>
            ))}
          </ol>
        </Section>

        <Section
          id="write"
          title="Writing a test"
          sub={
            <>
              A spec is a file ending in <C>Spec</C> that returns named test functions. Subfolders are groups you can run on
              their own.
            </>
          }
        >
          <div className="grid items-start gap-8 lg:grid-cols-2">
            <BlurFade inView>
              <Code html={code.spec} />
            </BlurFade>
            <Ticks
              items={[
                ["Failures point at the line.", "Every failure shows the spec file and line number."],
                ["Stuck tests don't hang the run.", <>Each test has its own timeout, so a <C>WaitForChild</C> that never returns fails one test.</>],
                ["Filter by anything.", <><C>lune run test unit Economy</C> runs a folder, a spec or a single test by name.</>],
                ["Strict by default.", <>The runtime, matchers and templates all pass <C>--!strict</C>.</>],
                ["Matchers you expect.", <><C>toBe</C>, <C>toEqual</C>, <C>toBeCloseTo</C>, <C>toContain</C>, <C>toThrow</C>, <C>toBeA</C> and more, each with <C>.never</C>.</>],
              ]}
            />
          </div>
        </Section>

        <Section
          id="network"
          title="Test networking without opening Studio"
          sub={
            <>
              <C>LuneTest.network</C> runs client and server code together inside Lune. RemoteEvents, RemoteFunctions and
              per-frame packet batching all work, so packet libraries need no setup.
            </>
          }
        >
          <div className="grid items-start gap-8 lg:grid-cols-2">
            <BlurFade inView>
              <Code html={code.network} />
            </BlurFade>
            <Ticks
              items={[
                ["Two sides, one process.", <>Code in <C>network.client</C> gets its own copy of every module, and <C>RunService:IsClient()</C> answers correctly for each side.</>],
                ["Delivered like Roblox.", "Messages arrive on a later frame with their arguments copied."],
                ["Handler errors fail the test.", "An error inside a remote handler isn't lost."],
                ["Spy on traffic.", <><C>network.spy(remote)</C> records everything sent through a remote.</>],
                ["Remotes from a table.", "Declare your remotes in the config and they exist in every test."],
              ]}
            />
          </div>
        </Section>

        <Section
          id="datastores"
          title="Test saved data with a table"
          sub={
            <>
              <C>LuneTest.datastores</C> swaps DataStoreService for in-memory stores inside Lune. Hand it the data a player
              already has, run your code, and check what was saved. No Studio, no published place.
            </>
          }
        >
          <div className="grid items-start gap-8 lg:grid-cols-2">
            <BlurFade inView>
              <Code html={code.datastores} />
            </BlurFade>
            <Ticks
              items={[
                ["Fill it with a table.", <><C>datastores.use(seed)</C> takes store name → key → value.</>],
                ["Read it back as a table.", "It returns the live contents, so you assert on what your code saved."],
                ["Honest where it matters.", "Values are copied in and out, and saving an Instance or a function throws."],
                ["The usual calls.", <><C>GetAsync</C>, <C>SetAsync</C>, <C>UpdateAsync</C>, <C>IncrementAsync</C> and <C>RemoveAsync</C>.</>],
                ["Off until you ask.", <>Without <C>use()</C>, DataStores refuse like an unpublished place, so ProfileStore keeps its own mock mode.</>],
              ]}
            />
          </div>
        </Section>

        <Section
          id="ci"
          title="CI/CD"
          sub="Unit specs run on any CI machine. Server specs can run on Roblox's own servers. Specs that need a real player still need Studio."
        >
          <BlurFade inView>
            <div className="overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full min-w-xl text-left text-sm">
                <thead className="bg-white/5 font-mono text-xs tracking-widest text-neutral-500 uppercase">
                  <tr>
                    <th className="px-5 py-3 font-normal">Kind of test</th>
                    <th className="px-5 py-3 font-normal">In CI?</th>
                    <th className="px-5 py-3 font-normal">How</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-neutral-300">
                  <tr>
                    <td className="px-5 py-3">Unit specs, including simulated client ↔ server</td>
                    <td className="px-5 py-3 font-bold text-emerald-400">Yes</td>
                    <td className="px-5 py-3"><C>lune run test unit</C></td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3">Server and shared specs needing the real engine</td>
                    <td className="px-5 py-3 font-bold text-emerald-400">Yes</td>
                    <td className="px-5 py-3"><C>lune run test --cloud</C></td>
                  </tr>
                  <tr>
                    <td className="px-5 py-3">Anything needing a real player, character or UI</td>
                    <td className="px-5 py-3 font-bold text-red-400">No</td>
                    <td className="px-5 py-3">Studio, on your own machine</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </BlurFade>

          <h3 className="mt-12 mb-4 text-xl font-semibold text-white">Unit tests on every push</h3>
          <BlurFade inView>
            <Code html={code.workflow} />
          </BlurFade>

          <h3 className="mt-12 mb-4 text-xl font-semibold text-white">Server specs on Roblox's servers</h3>
          <BlurFade inView>
            <div role="note" className="rounded-2xl border border-red-400/40 bg-red-500/10 p-5 text-sm leading-relaxed text-neutral-300">
              <strong className="flex gap-2.5 text-base text-red-300">
                <TriangleAlert className="mt-0.5 size-5 shrink-0" />
                Do NOT use your production game's Universe ID or Place ID. Create a blank place and use its IDs instead.
              </strong>
              <p className="mt-3">
                <b className="text-white">Your tests can overwrite live data.</b> Specs run inside the experience you
                configure, with full access to its DataStores, MemoryStores and messaging. A spec that calls <C>SetAsync</C>{" "}
                or <C>RemoveAsync</C> changes that experience's saved data for real. Pointed at your production game, a test
                could overwrite or delete real player data.
              </p>
              <p className="mt-3">
                The place itself is not overwritten: <C>--cloud</C> never saves or publishes anything to it. A blank test
                experience has no data to lose.
              </p>
            </div>
          </BlurFade>
          <ol className="mt-8 space-y-3 text-sm leading-relaxed text-neutral-400">
            {[
              <><b className="font-medium text-white">Create a blank test place.</b> In Studio: File → New → Baseplate, then File → Publish to Roblox.</>,
              <><b className="font-medium text-white">Copy its Universe ID and Start Place ID</b> from the ⋯ menu on the Creator Dashboard.</>,
              <><b className="font-medium text-white">Add them to <C>.lune/test.luau</C>:</b> <C>{"cloud = { universeId = …, placeId = … },"}</C></>,
              <><b className="font-medium text-white">Create an Open Cloud API key</b> with <C>luau-execution-sessions</C> → Write on only that test experience.</>,
              <><b className="font-medium text-white">Give the key to the run</b> as the <C>ROBLOX_API_KEY</C> environment variable (a repository secret in CI). Never put it in a file.</>,
              <><b className="font-medium text-white">Run</b> <C>lune run test --cloud</C>.</>,
            ].map((step, i) => (
              <BlurFade key={i} inView delay={0.06 * i}>
                <li className="flex gap-4">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-white/15 font-mono text-xs text-neutral-300">
                    {i + 1}
                  </span>
                  <span>{step}</span>
                </li>
              </BlurFade>
            ))}
          </ol>
          <p className="mt-8 max-w-3xl text-neutral-400">
            A cloud task is a bare server: no players, no client, no running physics, and your game's own scripts don't
            start. Client specs are listed as <span className="font-bold text-amber-400">SKIP</span> so nothing disappears
            silently.
          </p>
        </Section>

        <Section
          id="agents"
          title="Built for AI coding agents too"
          sub="Setup installs a skill that teaches Claude Code and Codex how to write LuneTest specs well: failing test first, behavior-named tests, boundaries and error paths, deterministic and independent tests."
        >
          <div className="grid gap-4 md:grid-cols-3">
            <Card delay={0} title="Claude Code" where=".claude/skills/lunetest-testing/">
              Picked up automatically when you ask for tests.
            </Card>
            <Card delay={0.08} title="Codex" where=".agents/skills/lunetest-testing/">
              Same skill file, in Codex's skills folder. Unit tests run inside its sandbox.
            </Card>
            <Card delay={0.16} title="Yours to edit" where="SKILL.md">
              It's a plain Markdown file. Add your project's conventions and commit it for the whole team.
            </Card>
          </div>
        </Section>

        <Section
          id="start"
          title="Already use Wally?"
          sub={
            <>
              Add LuneTest like any other package. You only run <C>init</C> once per project; after that, updating is just{" "}
              <C>wally install</C>.
            </>
          }
        >
          <BlurFade inView>
            <Code html={code.wally} />
            <div className="mt-4">
              <Command
                os={os}
                setOs={setOs}
                unix={"wally install\nlune run DevPackages/_Index/*/lunetest/lune/init.luau\nlune run test"}
                win={"wally install\nlune run (Resolve-Path DevPackages/_Index/*/lunetest/lune/init.luau)\nlune run test"}
              />
            </div>
            <p className="mt-4 text-sm text-neutral-500">
              The full reference (config, matchers, troubleshooting) is in the{" "}
              <a href="/lunetest/docs" className="text-[#9db4ff] underline-offset-4 hover:underline">
                documentation
              </a>
              .
            </p>
          </BlurFade>
        </Section>

        <footer className="border-t border-white/10">
          <div className="mx-auto max-w-5xl space-y-4 px-6 py-10 text-sm text-neutral-500">
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-neutral-300">
              <a href="/" className="inline-flex items-center gap-1.5 hover:text-white">
                <ArrowLeft className="size-3.5" /> Austin Barikdar
              </a>
              <a href={REPO} {...ext} className="hover:text-white">GitHub</a>
              <a href={`${REPO}#readme`} {...ext} className="hover:text-white">Documentation</a>
              <a href={`${REPO}/issues/new/choose`} {...ext} className="hover:text-white">Report a bug</a>
              <a href={`${REPO}/blob/main/CONTRIBUTING.md`} {...ext} className="hover:text-white">Contributing</a>
              <a href={`${REPO}/blob/main/LICENSE`} {...ext} className="hover:text-white">MIT License</a>
            </div>
            <p>
              Built on <A href="https://github.com/lune-org/lune">Lune</A>, <A href="https://github.com/rojo-rbx/rojo">Rojo</A>,{" "}
              <A href="https://github.com/UpliftGames/wally">Wally</A> and <A href="https://github.com/rojo-rbx/rokit">Rokit</A>.{" "}
              <A href={`${REPO}#credits`}>Full credits</A>.
            </p>
            <p>LuneTest is an independent project, not affiliated with Roblox Corporation or the projects above.</p>
          </div>
        </footer>
      </main>
    </MotionConfig>
  )
}
