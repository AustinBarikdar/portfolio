import { useEffect, useState, type ReactNode } from "react"
import { Check, Copy, Info, TriangleAlert } from "lucide-react"

// LuneTest documentation, served at /lunetest/docs. The content follows the README in the
// LuneTest repo; when a feature changes there, change it here too.
const REPO = "https://github.com/AustinBarikdar/LuneTest"
const ext = { target: "_blank", rel: "noreferrer" }

function C({ children }: { children: ReactNode }) {
  return <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[0.85em] text-neutral-200">{children}</code>
}

function A({ href, children }: { href: string; children: ReactNode }) {
  const outside = href.startsWith("http")
  return (
    <a href={href} {...(outside ? ext : {})} className="text-[#9db4ff] underline-offset-4 hover:underline">
      {children}
    </a>
  )
}

function P({ children }: { children: ReactNode }) {
  return <p className="mt-4 leading-relaxed text-neutral-300">{children}</p>
}

function H3({ children }: { children: ReactNode }) {
  return <h3 className="mt-10 text-lg font-semibold tracking-tight text-white">{children}</h3>
}

function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-neutral-300 marker:text-neutral-600">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  )
}

function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="mt-6 space-y-6">
      {items.map((item, i) => (
        <li key={i} className="flex gap-4">
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-white/15 font-mono text-xs text-[#f4e9c1]">
            {i + 1}
          </span>
          <div className="min-w-0 flex-1 leading-relaxed text-neutral-300 [&>*:first-child]:mt-0">{item}</div>
        </li>
      ))}
    </ol>
  )
}

function Note({ warn, children }: { warn?: boolean; children: ReactNode }) {
  const Icon = warn ? TriangleAlert : Info
  return (
    <div
      role="note"
      className={`mt-6 flex gap-3 rounded-xl border p-4 text-sm leading-relaxed ${
        warn ? "border-amber-400/25 bg-amber-400/10 text-amber-100" : "border-[#9db4ff]/25 bg-[#9db4ff]/10 text-neutral-200"
      }`}
    >
      <Icon className={`mt-0.5 size-4 shrink-0 ${warn ? "text-amber-300" : "text-[#9db4ff]"}`} />
      <div>{children}</div>
    </div>
  )
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full text-left text-sm">
        <thead className="bg-white/5 text-neutral-400">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-2.5 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/10 text-neutral-300">
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3 align-top leading-relaxed">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ponytail: a few regexes, not a parser. Good enough for the short samples on this page;
// swap in a real highlighter if samples grow past what comments, strings and keywords cover.
const KEYWORDS = /\b(local|function|return|end|if|then|else|for|do|in|nil|true|false|not|and|or)\b/g
function highlight(source: string, lang: "luau" | "sh" | "text"): string {
  const safe = source.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  if (lang === "text") return safe
  const comment = lang === "luau" ? /(--.*)$/ : /(#.*)$/
  return safe
    .split("\n")
    .map((line) => {
      const [code, ...rest] = line.split(comment)
      const tail = rest.join("")
      const body =
        lang === "luau"
          ? code
              .split(/("[^"]*")/)
              .map((part, i) => (i % 2 ? `<span class="s">${part}</span>` : part.replace(KEYWORDS, '<span class="k">$1</span>')))
              .join("")
          : code
      return body + (tail ? `<span class="c">${tail}</span>` : "")
    })
    .join("\n")
}

function Code({ children, lang = "luau", title }: { children: string; lang?: "luau" | "sh" | "text"; title?: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () =>
    navigator.clipboard.writeText(children).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    })
  return (
    <div className="mt-6 overflow-hidden rounded-xl border border-white/10 bg-neutral-950">
      <div className="flex items-center border-b border-white/10 px-4 py-2 text-xs text-neutral-500">
        <span className="font-mono">{title ?? lang}</span>
        <button
          onClick={copy}
          aria-label="Copy code"
          className="ml-auto inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check className="size-3.5 text-emerald-400" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      {/* Static strings from this file, escaped in highlight(). */}
      <pre
        className="lt-code overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-neutral-300"
        dangerouslySetInnerHTML={{ __html: highlight(children, lang) }}
      />
    </div>
  )
}

type Doc = { id: string; title: string; body: ReactNode }
const groups: { name: string; docs: Doc[] }[] = [
  {
    name: "Getting started",
    docs: [
      {
        id: "introduction",
        title: "Introduction",
        body: (
          <>
            <P>
              LuneTest runs the tests for a Roblox game from the terminal with one command, <C>lune run test</C>. A test
              can run in three places, and LuneTest picks the fastest one that can actually run it.
            </P>
            <Table
              head={["Kind", "Where it runs", "Use it for"]}
              rows={[
                [<b className="text-white">Unit</b>, "Inside Lune, no Studio. Thousands of tests in a fraction of a second.", "Functions, data, state machines, client ↔ server messaging, save and load logic"],
                [<b className="text-white">E2E</b>, "A real Studio play session, started in the background and closed afterwards.", "Anything that needs the real engine: characters, physics, UI layout, input"],
                [<b className="text-white">Cloud</b>, "Roblox's servers, through Open Cloud.", "Server specs in CI, where there is no Studio"],
              ]}
            />
            <P>
              Every e2e spec is tried in Lune first. Only the ones that fail there are rerun in Studio, and Studio's result
              is final. The exit code is 0 when everything passes and 1 when something fails, so it works in scripts and CI.
            </P>
          </>
        ),
      },
      {
        id: "installation",
        title: "Installation",
        body: (
          <>
            <P>
              You need <A href="https://rojo.space">Rojo</A> 7, <A href="https://lune-org.github.io/docs">Lune</A> 0.10 or
              newer, and <A href="https://wally.run">Wally</A>. E2E specs also need Roblox Studio on macOS or Windows, signed
              in.
            </P>
            <H3>One command</H3>
            <P>Run this in your Rojo project folder.</P>
            <Code lang="sh" title="macOS / Linux">
              {"curl -fsSL https://raw.githubusercontent.com/AustinBarikdar/LuneTest/main/install.luau | lune run -"}
            </Code>
            <Code lang="sh" title="Windows PowerShell">
              {'cmd /c "curl -fsSL https://raw.githubusercontent.com/AustinBarikdar/LuneTest/main/install.luau | lune run -"'}
            </Code>
            <P>
              It adds LuneTest to <C>wally.toml</C>, runs <C>wally install</C>, sets the project up, and runs the example
              unit tests so you can see it working. It is safe to run again.
            </P>
            <H3>With Wally, by hand</H3>
            <Steps
              items={[
                <>
                  Add LuneTest to <C>wally.toml</C>.
                  <Code lang="text" title="wally.toml">
                    {'[dev-dependencies]\nLuneTest = "austinbarikdar/lunetest@0.1.0"'}
                  </Code>
                </>,
                <>
                  Download it.
                  <Code lang="sh">{"wally install"}</Code>
                </>,
                <>
                  Run <C>init</C> once per project.
                  <Code lang="sh" title="macOS / Linux">
                    {"lune run DevPackages/_Index/*/lunetest/lune/init.luau"}
                  </Code>
                  <Code lang="sh" title="Windows PowerShell">
                    {"lune run (Resolve-Path DevPackages/_Index/*/lunetest/lune/init.luau)"}
                  </Code>
                </>,
                <>
                  Run your tests.
                  <Code lang="sh">{"lune run test"}</Code>
                </>,
              ]}
            />
            <H3>What init creates</H3>
            <List
              items={[
                <>
                  <C>.lune/test.luau</C>: the launcher and your config.
                </>,
                <>
                  <C>tests/</C>: example unit and e2e specs.
                </>,
                <>
                  <C>.gitignore</C> entries for the files LuneTest generates.
                </>,
                <>A skill file that teaches Claude Code and Codex to write LuneTest specs.</>,
                <>The Studio plugin that starts and reports e2e runs.</>,
              ]}
            />
            <Note>
              Updating later is just <C>wally install</C>. Teammates never run <C>init</C>: the launcher and tests are
              committed with your project.
            </Note>
          </>
        ),
      },
      {
        id: "first-test",
        title: "Your first test",
        body: (
          <>
            <P>
              A spec is a ModuleScript whose name ends in <C>Spec</C>. It returns a table of named test functions. Save this
              as <C>tests/unit/Economy/CoinsSpec.luau</C>:
            </P>
            <Code>
              {`--!strict
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local expect = require(ReplicatedStorage.LuneTest).expect
local Coins = require(ReplicatedStorage.Shared.Coins)

return {
	["adds coins"] = function()
		expect(Coins.add(10, 5)).toBe(15)
	end,

	["rejects negative amounts"] = function()
		expect(function()
			Coins.add(10, -1)
		end).toThrow("must be positive")
	end,
}`}
            </Code>
            <P>Then run it:</P>
            <Code lang="sh">{"lune run test unit Economy"}</Code>
            <Code lang="text" title="output">
              {`  PASS  [unit] Economy/CoinsSpec › adds coins
  PASS  [unit] Economy/CoinsSpec › rejects negative amounts

[lunetest] 2 passed, 0 failed (0.05s)`}
            </Code>
            <P>A failure shows the spec file and the line that failed.</P>
          </>
        ),
      },
    ],
  },
  {
    name: "Writing tests",
    docs: [
      {
        id: "specs",
        title: "Where specs go",
        body: (
          <>
            <P>The folder a spec lives in decides what kind of test it is. Any subfolder is a group you can run on its own.</P>
            <Table
              head={["Folder", "Runs as", "Where"]}
              rows={[
                [<C>tests/unit/</C>, "Unit specs", "Inside Lune, always"],
                [<C>tests/e2e/server/</C>, "The server", "Lune first, then Studio or the cloud"],
                [<C>tests/e2e/shared/</C>, "The server", "Lune first, then Studio or the cloud"],
                [<C>tests/e2e/client/</C>, "A client", "Lune first, then Studio"],
              ]}
            />
            <P>
              Other modules in those folders are treated as helpers and never run as tests. Everything in LuneTest passes{" "}
              <C>--!strict</C>, so your specs can too.
            </P>
            <Note>
              Tests run in name order with no reset between them. Build fresh state inside each test and clean up what you
              create, so no test depends on another having run first.
            </Note>
          </>
        ),
      },
      {
        id: "matchers",
        title: "Matchers",
        body: (
          <>
            <P>
              <C>expect(value)</C> returns the matchers below. Put <C>.never</C> in front of any of them to negate it.
            </P>
            <Table
              head={["Matcher", "Passes when"]}
              rows={[
                [<C>toBe(x)</C>, "The value is equal to x (==)."],
                [<C>toEqual(x)</C>, "The value deep-equals x. Use this for tables."],
                [<C>toBeTruthy()</C>, "The value is not nil and not false."],
                [<C>toBeFalsy()</C>, "The value is nil or false."],
                [<C>toBeNil()</C>, "The value is nil."],
                [<C>toBeA(typeName)</C>, "typeof(value) is typeName."],
                [<C>toBeCloseTo(n, epsilon?)</C>, "The number is within epsilon of n."],
                [<C>toBeGreaterThan(n)</C>, "The number is greater than n."],
                [<C>toBeLessThan(n)</C>, "The number is less than n."],
                [<C>toContain(x)</C>, "The array contains x, or the string contains the substring x."],
                [<C>toThrow(substring?)</C>, "The function errors, and the message contains substring if one is given."],
              ]}
            />
            <Code>
              {`expect(profile).toEqual({ coins = 50 })
expect(0.1 + 0.2).toBeCloseTo(0.3)
expect(player.Character).never.toBeNil()`}
            </Code>
          </>
        ),
      },
    ],
  },
  {
    name: "Running tests",
    docs: [
      {
        id: "commands",
        title: "Commands",
        body: (
          <>
            <Code lang="sh">
              {`lune run test                        # everything
lune run test unit                   # unit specs only (no Studio)
lune run test e2e                    # e2e specs only
lune run test unit Economy           # tests whose name contains "Economy"
lune run test unit Economy Network   # ...or "Network"
lune run test --fresh                # retry every e2e spec in Lune, ignoring the cache
lune run test --why                  # also print why each spec couldn't finish in Lune
lune run test --cloud                # server and shared e2e specs on Roblox's servers
lune run test --cloud --dry-run      # print the Open Cloud calls without sending them`}
            </Code>
            <P>
              A test's full name is <C>[kind] Group/SubGroup/SpecName › test name</C>, so a filter can pick a folder, a spec
              file or a single test.
            </P>
          </>
        ),
      },
      {
        id: "fallback",
        title: "Lune first, Studio fallback",
        body: (
          <>
            <P>
              Many specs written for Studio pass in Lune too, so every e2e spec is tried there first. Each output line says
              where the test ran.
            </P>
            <Code lang="text" title="output">
              {`  PASS  [server] ExampleServerSpec › runs on the server  (lune)
[lunetest] 2 of 3 e2e specs need Studio
[lunetest] running in Studio (in the background)...
  PASS  [server] Combat/RaycastSpec › ray into empty space hits nothing  (studio)
  PASS  [client] ExampleClientSpec › has a character  (studio)`}
            </Code>
            <List
              items={[
                <>
                  <b className="text-white">A spec with any failure in Lune is rerun in Studio.</b> Studio's result is final,
                  so a gap in Lune can never cause a false failure.
                </>,
                <>
                  <b className="text-white">Studio only opens when needed,</b> in its own background instance that closes
                  when the run ends. A Studio you already have open is left alone.
                </>,
                <>
                  <b className="text-white">Studio-only specs are remembered</b> in <C>lunetest.cache.json</C> and skip the
                  Lune attempt next time. Editing the spec, or <C>--fresh</C>, retries it.
                </>,
                <>
                  <b className="text-white">
                    <C>--why</C> shows what sent each spec to Studio,
                  </b>{" "}
                  for example <C>Raycast is not a valid member of Workspace</C>. Use it to see whether a spec needs the real
                  engine or could be restructured to stay in Lune.
                </>,
              ]}
            />
          </>
        ),
      },
      {
        id: "emulation",
        title: "What Lune emulates",
        body: (
          <>
            <P>
              Lune's Roblox library provides instances and datatypes but little engine behavior. LuneTest adds the parts
              that are plain bookkeeping. Each one is held by a spec that passes both in Lune and in real Studio.
            </P>
            <Table
              head={["Area", "What works in Lune"]}
              rows={[
                ["Place", <><C>game.PlaceId</C>, <C>GameId</C>, <C>JobId</C> and related ids report what a local test place reports (0 or empty). <C>game:IsLoaded()</C> and <C>game:BindToClose</C> answer per side.</>],
                ["Datatypes", <><C>TweenInfo</C>, <C>RaycastParams</C>, <C>OverlapParams</C> and <C>Random</C>. Random is deterministic for a seed but does not give Roblox's exact numbers.</>],
                ["Instances", <><C>Instance.new(class, parent)</C>, a new Humanoid with 100 health, and a <C>WaitForChild</C> that waits.</>],
                ["Player", <>A simulated player with a <C>PlayerGui</C> filled from StarterGui, a <C>Backpack</C> filled from StarterPack, and an empty <C>StarterGear</C>. There is no character.</>],
                ["Events", <><C>BindableEvent</C> and <C>BindableFunction</C>, plus remotes and <C>RunService</C> frame events from the simulated network.</>],
                ["Services", <><C>Debris:AddItem</C>, <C>HttpService:GenerateGUID</C>, <C>workspace:GetServerTimeNow</C>, Keyframe markers, and <C>DataStoreService</C> refusing like an unpublished place.</>],
              ]}
            />
            <Note>
              Physics, raycasts, characters, input and UI layout are not emulated. Neither are change events such as{" "}
              <C>AttributeChanged</C>, <C>ChildAdded</C>, <C>Destroying</C> and <C>Humanoid.Died</C>. Specs that rely on
              them fall back to Studio.
            </Note>
          </>
        ),
      },
    ],
  },
  {
    name: "Test tools",
    docs: [
      {
        id: "network",
        title: "Simulated network",
        body: (
          <>
            <P>
              <C>LuneTest.network</C> runs client and server code together inside Lune, so RemoteEvents, RemoteFunctions and
              packet libraries can be tested without Studio. It is for unit specs.
            </P>
            <Code>
              {`local expect, network = LuneTest.expect, LuneTest.network

return {
	["server answers a ping"] = function()
		network.server(function()
			remote.OnServerEvent:Connect(function(player, msg)
				remote:FireClient(player, msg .. " pong")
			end)
		end)

		local reply: string? = nil
		network.client(function()
			remote.OnClientEvent:Connect(function(msg)
				reply = msg
			end)
			remote:FireServer("ping")
		end)

		network.flush()
		expect(reply).toBe("ping pong")
	end,
}`}
            </Code>
            <Table
              head={["Function", "What it does"]}
              rows={[
                [<C>network.server(fn, ...)</C>, "Runs fn as the server and returns what it returns. Spec code outside either call also counts as the server."],
                [<C>network.client(fn, ...)</C>, <>Runs fn as the client. <C>RunService:IsClient()</C> is true and <C>Players.LocalPlayer</C> is set.</>],
                [<C>network.flush(frames?)</C>, "Waits a few frames so queued remotes and Heartbeat batches are delivered, then re-throws any error a handler hit."],
                [<C>network.spy(remote)</C>, "Returns a live list of every message sent through the remote, with its direction and arguments."],
                [<C>network.player()</C>, "The simulated player. It joins the first time client code runs."],
              ]}
            />
            <List
              items={[
                "Modules load once per side, so client code gets its own copy of every module, as a real client does.",
                "Messages arrive on a later frame with their arguments copied.",
                "An error inside a remote handler fails the test instead of being lost.",
              ]}
            />
          </>
        ),
      },
      {
        id: "datastores",
        title: "Fake DataStores",
        body: (
          <>
            <P>
              <C>LuneTest.datastores</C> swaps <C>DataStoreService</C> for in-memory stores inside Lune. You fill them with
              a table and read what your code saved back as a table. It is for unit specs.
            </P>
            <Code>
              {`local DataStoreService = game:GetService("DataStoreService")
local expect, datastores = LuneTest.expect, LuneTest.datastores

return {
	["a returning player keeps their coins"] = function()
		-- store name -> key -> value
		local data = datastores.use({
			PlayerData = { Player_1 = { coins = 50 } },
		})

		local store = DataStoreService:GetDataStore("PlayerData")
		store:UpdateAsync("Player_1", function(old: { coins: number })
			old.coins += 10
			return old
		end)

		expect(data.PlayerData.Player_1.coins).toBe(60)
		datastores.reset()
	end,
}`}
            </Code>
            <Table
              head={["Function", "What it does"]}
              rows={[
                [<C>datastores.use(seed?)</C>, <>Turns the fake stores on, filled from seed, and returns the live contents. A store opened with a scope is listed as <C>"Name/scope"</C>.</>],
                [<C>datastores.reset()</C>, "Turns them off again. Call it at the end of each test that calls use()."],
              ]}
            />
            <List
              items={[
                <>
                  <b className="text-white">Supported:</b> <C>GetAsync</C>, <C>SetAsync</C>, <C>UpdateAsync</C>,{" "}
                  <C>IncrementAsync</C> and <C>RemoveAsync</C>. Values are copied in and out, and saving an Instance or a
                  function throws.
                </>,
                <>
                  <b className="text-white">Not supported:</b> key info and versions, <C>GetSortedAsync</C>, request budgets
                  and throttling. Calls return immediately instead of yielding.
                </>,
                <>
                  <b className="text-white">Off by default.</b> Until a spec calls <C>use()</C>, <C>GetDataStore</C> throws
                  as it does in an unpublished place, so libraries such as ProfileStore keep using their own mock mode.
                </>,
              ]}
            />
          </>
        ),
      },
      {
        id: "remotes",
        title: "Remotes table",
        body: (
          <>
            <P>
              If your game keeps its remotes in a table, declare it in the launcher config. LuneTest creates the instances
              in the test place, so they exist in unit and e2e runs.
            </P>
            <Code title=".lune/test.luau">
              {`remotes = {
	["ReplicatedStorage.Remotes"] = {
		"Chat",                        -- a bare name is a RemoteEvent
		GetData = "RemoteFunction",
		Move = "UnreliableRemoteEvent",
	},
},`}
            </Code>
            <P>The keys are parent paths. Folders along the path are created if they don't exist.</P>
          </>
        ),
      },
    ],
  },
  {
    name: "CI/CD",
    docs: [
      {
        id: "ci-unit",
        title: "Unit tests on every push",
        body: (
          <>
            <P>Unit specs need nothing from Roblox, so they run on any CI runner. Add this file to your repository:</P>
            <Code lang="sh" title=".github/workflows/test.yml">
              {`name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: CompeyDev/setup-rokit@v0.1.2   # installs Rojo, Lune and Wally from rokit.toml
      - run: wally install
      - run: lune run test unit`}
            </Code>
          </>
        ),
      },
      {
        id: "ci-cloud",
        title: "Server specs on Roblox's servers",
        body: (
          <>
            <P>
              <C>--cloud</C> runs your <C>tests/e2e/server</C> and <C>tests/e2e/shared</C> specs in an Open Cloud Luau
              execution task: a real Roblox server, with no Studio and no window.
            </P>
            <Note warn>
              <b>Use a blank test place, never your production game.</b> Specs run inside the experience you configure and
              can overwrite its saved data. The place itself is never changed.
            </Note>
            <Steps
              items={[
                <>Create a blank place in Studio and publish it privately.</>,
                <>
                  Copy its Universe ID and Start Place ID from the{" "}
                  <A href="https://create.roblox.com/dashboard/creations">Creator Dashboard</A>.
                </>,
                <>
                  Put them in the launcher config.
                  <Code title=".lune/test.luau">{"cloud = { universeId = 1234567890, placeId = 9876543210 },"}</Code>
                </>,
                <>
                  Create an Open Cloud API key with <C>luau-execution-sessions</C> (Write) on that experience, and store it
                  as the <C>ROBLOX_API_KEY</C> secret in your repository. The key never goes in a file.
                </>,
                <>
                  Change the last step of the workflow.
                  <Code lang="sh" title=".github/workflows/test.yml">
                    {`      - run: lune run test --cloud
        env:
          ROBLOX_API_KEY: \${{ secrets.ROBLOX_API_KEY }}`}
                  </Code>
                </>,
              ]}
            />
            <List
              items={[
                "It is a bare server: no player joins, so there is no client, character or UI. Client specs are listed as SKIP.",
                "Lune goes first here too. Only specs that fail in Lune are sent to the cloud.",
                "A task can run for 5 minutes at most.",
              ]}
            />
            <P>
              The full step-by-step version, including how to create the API key, is in the{" "}
              <A href={`${REPO}#cicd`}>README</A>.
            </P>
          </>
        ),
      },
    ],
  },
  {
    name: "Reference",
    docs: [
      {
        id: "config",
        title: "Config",
        body: (
          <>
            <P>
              The config is the table at the top of <C>.lune/test.luau</C>.
            </P>
            <Table
              head={["Key", "Default", "Meaning"]}
              rows={[
                [<C>project</C>, <C>"default.project.json"</C>, "Base Rojo project. Your file is never changed."],
                [<C>unit</C>, <C>"tests/unit"</C>, "Unit spec folder."],
                [<C>e2e</C>, <C>"tests/e2e"</C>, "Folder holding server/, client/ and shared/."],
                [<C>testTimeout</C>, <C>30</C>, "Seconds before a single test counts as hung."],
                [<C>timeout</C>, <C>300</C>, "Seconds to wait for Studio to report back."],
                [<C>clientTimeout</C>, <C>90</C>, "Seconds the Studio client gets to start."],
                [<C>startTimeout</C>, <C>90</C>, "Seconds Studio gets to enter Play before the test place is reopened once."],
                [<C>port</C>, <C>44774</C>, "First port tried for Studio's results. The next free one is used if it's taken."],
                [<C>fallback</C>, <C>true</C>, "Try e2e specs in Lune first and send only the failures to Studio."],
                [<C>remotes</C>, "none", <>See <A href="#remotes">Remotes table</A>.</>],
                [<C>cloud</C>, "none", <>IDs of a blank test place for <C>--cloud</C>. See <A href="#ci-cloud">CI/CD</A>.</>],
              ]}
            />
          </>
        ),
      },
      {
        id: "agents",
        title: "AI coding agents",
        body: (
          <>
            <P>
              <C>init</C> adds a skill that teaches Claude Code and Codex how to write LuneTest specs: the spec format,
              where each kind of test goes, the matchers and test tools, and established testing practice. Both tools pick
              it up automatically when you ask for tests.
            </P>
            <Table
              head={["Tool", "Where the skill lives"]}
              rows={[
                ["Claude Code", <C>.claude/skills/lunetest-testing/SKILL.md</C>],
                ["Codex", <C>.agents/skills/lunetest-testing/SKILL.md</C>],
              ]}
            />
            <P>
              It is a plain Markdown file. Edit it to add your project's conventions and commit it so your whole team's
              agents get it.
            </P>
          </>
        ),
      },
      {
        id: "troubleshooting",
        title: "Troubleshooting",
        body: (
          <>
            <Table
              head={["What you see", "What to do"]}
              rows={[
                [<C>LuneTest needs Lune 0.10 or newer</C>, <>Setup updates the pin in <C>rokit.toml</C> for you. Run <C>rokit install</C>, then the command again.</>],
                [<C>got Unicode character U+feff</C>, <>On Windows, run the install command through <C>cmd /c</C> as shown under <A href="#installation">Installation</A>.</>],
                [<C>another `lune run test` is still running</C>, "Wait for the other run in this project to finish, or stop it."],
                ["A spec keeps going to Studio after you fixed a module", <>Run <C>lune run test --fresh</C>. The cache only notices changes to the spec file itself.</>],
                ["You don't know why a spec needs Studio", <>Run <C>lune run test --why</C>.</>],
                [<C>403 Scope not authorized</C>, <>The API key needs the test experience added under <C>luau-execution-sessions</C> with Write.</>],
              ]}
            />
            <P>
              More cases, including slow machines and Studio that never enters Play, are covered in the{" "}
              <A href={`${REPO}#troubleshooting`}>README</A>. Found a bug? <A href={`${REPO}/issues/new/choose`}>Report it</A>.
            </P>
          </>
        ),
      },
    ],
  },
]

const allDocs = groups.flatMap((group) => group.docs)

function Sidebar({ active, onPick }: { active: string; onPick?: () => void }) {
  return (
    <nav aria-label="Documentation" className="space-y-6 text-sm">
      {groups.map((group) => (
        <div key={group.name}>
          <p className="px-3 font-medium text-white">{group.name}</p>
          <ul className="mt-2 space-y-0.5">
            {group.docs.map((doc) => (
              <li key={doc.id}>
                <a
                  href={`#${doc.id}`}
                  onClick={onPick}
                  aria-current={active === doc.id ? "true" : undefined}
                  className={`block rounded-md border-l-2 px-3 py-1.5 transition-colors ${
                    active === doc.id
                      ? "border-[#f4e9c1] bg-white/5 text-white"
                      : "border-transparent text-neutral-400 hover:text-white"
                  }`}
                >
                  {doc.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export default function LuneTestDocs() {
  const [active, setActive] = useState(allDocs[0].id)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    document.title = "LuneTest documentation"
    // A link straight to a section: the browser tried to scroll before this lazy page existed.
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
    // The section nearest the top of the viewport is the current one.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id)
        }
      },
      { rootMargin: "-80px 0px -70% 0px" },
    )
    for (const doc of allDocs) {
      const element = document.getElementById(doc.id)
      if (element) observer.observe(element)
    }
    return () => observer.disconnect()
  }, [])

  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-black/70 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-6 text-sm">
          <a href="/lunetest" className="flex items-center gap-2 font-semibold text-white">
            <img src="/lunetest-logo.svg" alt="" className="size-6" /> LuneTest
          </a>
          <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-xs text-neutral-400">Docs</span>
          <button
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            className="ml-auto rounded-full border border-white/15 px-3.5 py-1.5 text-white lg:hidden"
          >
            Menu
          </button>
          <a href={REPO} {...ext} className="rounded-full border border-white/15 px-3.5 py-1.5 text-white transition-colors hover:bg-white/10 lg:ml-auto">
            GitHub
          </a>
        </div>
        {menuOpen && (
          <div className="max-h-[70vh] overflow-y-auto border-t border-white/10 px-3 py-4 lg:hidden">
            <Sidebar active={active} onPick={() => setMenuOpen(false)} />
          </div>
        )}
      </header>

      <div className="mx-auto flex max-w-6xl gap-10 px-6">
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-56 shrink-0 overflow-y-auto py-10 [scrollbar-width:none] lg:block">
          <Sidebar active={active} />
        </aside>

        <article className="min-w-0 flex-1 py-10 lg:max-w-3xl">
          <p className="text-sm text-[#f4e9c1]">Documentation</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white">LuneTest</h1>
          <p className="mt-4 text-lg text-neutral-400">
            Test your Roblox game from the terminal: fast unit tests in Lune, real Studio for end-to-end, Open Cloud for CI.
          </p>

          {groups.map((group) =>
            group.docs.map((doc) => (
              <section key={doc.id} id={doc.id} className="scroll-mt-20 border-t border-white/10 pt-12 mt-12">
                <p className="text-xs tracking-wide text-neutral-500 uppercase">{group.name}</p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white">{doc.title}</h2>
                {doc.body}
              </section>
            )),
          )}

          <footer className="mt-16 border-t border-white/10 py-10 text-sm text-neutral-500">
            <a href="/lunetest" className="text-neutral-300 hover:text-white">
              ← Back to the LuneTest page
            </a>
            <span className="mx-3">·</span>
            <A href={`${REPO}#readme`}>README on GitHub</A>
          </footer>
        </article>
      </div>
    </main>
  )
}
