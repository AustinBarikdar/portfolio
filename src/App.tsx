import { lazy, Suspense, useEffect, useState, type ReactNode, type SVGProps } from "react"
import { ArrowUpRight, FolderGit2, Globe, GraduationCap, Home, Mail, Trophy, User } from "lucide-react"

import { MotionConfig } from "motion/react"

import { AnimatedGridPattern } from "@/components/ui/animated-grid-pattern"
import { AnimatedShinyText } from "@/components/ui/animated-shiny-text"
import { AuroraText } from "@/components/ui/aurora-text"
import { BlurFade } from "@/components/ui/blur-fade"
import { BorderBeam } from "@/components/ui/border-beam"
import { Dock, DockIcon } from "@/components/ui/dock"
import { MagicCard } from "@/components/ui/magic-card"
import { Marquee } from "@/components/ui/marquee"
import { Meteors } from "@/components/ui/meteors"
import { ScrollProgress } from "@/components/ui/scroll-progress"
import { ShineBorder } from "@/components/ui/shine-border"
import { TextAnimate } from "@/components/ui/text-animate"
import { now, profile, projects as curated, skills, type Project } from "@/content"

// three.js is the heavy part of the bundle; load it after first paint.
const Scene = lazy(() => import("@/components/Scene"))

// lucide dropped brand icons, so the GitHub mark is inlined.
function GithubIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.13v3.16c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  )
}

const ext = { target: "_blank", rel: "noreferrer" }
// Pages on this site (e.g. /lunetest) open in the same tab.
const linkProps = (href: string) => (href.startsWith("/") ? {} : ext)

function Section({ id, label, title, children }: { id: string; label: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto w-full max-w-6xl scroll-mt-16 px-6 py-24 sm:py-32">
      <BlurFade inView>
        <p className="font-mono text-xs tracking-widest text-neutral-500 uppercase">{label}</p>
      </BlurFade>
      <TextAnimate
        as="h2"
        by="word"
        animation="blurInUp"
        startOnView
        once
        className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-5xl"
      >
        {title}
      </TextAnimate>
      <div className="mt-12">{children}</div>
    </section>
  )
}

function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-neutral-300">
      {children}
    </span>
  )
}

// Bento layout on a 6-column grid: one span per project, in order.
const spans = ["md:col-span-4", "md:col-span-2", "md:col-span-3", "md:col-span-3", "md:col-span-2", "md:col-span-4"]

// Shows the repos pinned on the GitHub profile, in pinned order. /api/pinned (a Vercel function)
// supplies them; anything written up in content.ts keeps its longer blurb and awards.
// Until it answers, or if it fails (e.g. local dev), the curated list is shown as is.
function usePinnedProjects() {
  const [list, setList] = useState(curated)
  useEffect(() => {
    fetch("/api/pinned")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((pinned: Project[]) => {
        if (!Array.isArray(pinned) || pinned.length === 0) return
        const byRepo = new Map(curated.map((p) => [p.repo.toLowerCase(), p]))
        setList(pinned.map((p) => ({ ...p, ...byRepo.get(p.repo.toLowerCase()) })))
      })
      .catch(() => {})
  }, [])
  return list
}

export default function App() {
  const projects = usePinnedProjects()
  const allSkills = Object.values(skills).flat()

  return (
    // reducedMotion="user": motion's transforms are skipped for people who ask the OS for less motion.
    <MotionConfig reducedMotion="user">
    <main className="relative overflow-x-clip pb-28">
      <ScrollProgress className="h-0.5 from-[#a78bfa] via-[#818cf8] to-[#38bdf8]" />
      {/* Hero */}
      <section id="top" className="relative flex min-h-svh items-center">
        <div className="pointer-events-none absolute inset-0 opacity-40 lg:opacity-100" aria-hidden="true">
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-black" />

        <div className="relative mx-auto w-full max-w-6xl px-6">
          <BlurFade delay={0.1}>
            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm backdrop-blur transition-colors hover:bg-white/10"
            >
              <span className="size-1.5 rounded-full bg-emerald-400" />
              <AnimatedShinyText className="text-neutral-400">{profile.status}</AnimatedShinyText>
            </a>
          </BlurFade>
          <h1 className="mt-8 text-6xl leading-[0.95] font-semibold tracking-tighter text-white sm:text-8xl lg:text-9xl">
            <TextAnimate as="span" by="character" animation="blurInUp" delay={0.2} duration={0.5} className="block">
              Austin
            </TextAnimate>
            <BlurFade delay={0.6} duration={0.8}>
              <AuroraText colors={["#ffffff", "#a78bfa", "#38bdf8", "#ffffff"]} speed={0.8}>
                Barikdar
              </AuroraText>
            </BlurFade>
          </h1>
          <BlurFade delay={0.3}>
            <p className="mt-6 font-mono text-sm text-neutral-400">
              {profile.role} · {profile.degree} @ {profile.school} ’28
            </p>
            <p className="mt-4 max-w-xl text-lg text-neutral-300 sm:text-xl">{profile.tagline}</p>
          </BlurFade>
          <BlurFade delay={0.4}>
            <div className="mt-10 flex flex-wrap gap-3">
              <a
                href={profile.github}
                {...ext}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-85"
              >
                <GithubIcon className="size-4" /> GitHub
              </a>
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white backdrop-blur transition-colors hover:bg-white/10"
              >
                See my work
              </a>
            </div>
          </BlurFade>
        </div>
      </section>

      {/* Tech marquee */}
      <div className="relative border-y border-white/10 py-4">
        <Marquee pauseOnHover className="[--duration:45s] [--gap:2.5rem]">
          {allSkills.map((s) => (
            <span key={s} className="font-mono text-sm text-neutral-500">
              {s}
            </span>
          ))}
        </Marquee>
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-linear-to-r from-black" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-linear-to-l from-black" />
      </div>

      {/* Projects */}
      <Section id="projects" label="01 — Work" title="Things I've built">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
          {projects.map((p, i) => (
            <BlurFade
              key={p.name}
              inView
              delay={0.05 * i}
              className={`relative rounded-2xl transition-transform duration-300 hover:-translate-y-1.5 ${spans[i % spans.length]}`}
            >
              <MagicCard className="h-full rounded-2xl" gradientFrom="#a78bfa" gradientTo="#38bdf8" gradientColor="#171717">
                <article className="flex h-full flex-col p-6 sm:p-8">
                  {p.preview && (
                    <a
                      href={p.site ?? p.repo}
                      {...linkProps(p.site ?? p.repo)}
                      tabIndex={-1}
                      aria-hidden="true"
                      className="relative -mx-6 -mt-6 mb-6 block h-52 overflow-hidden rounded-t-2xl sm:-mx-8 sm:-mt-8 sm:h-64"
                    >
                      <img
                        src={p.preview}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover object-top opacity-80 transition duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-black to-transparent" />
                    </a>
                  )}
                  {p.award && (
                    <p className="mb-4 inline-flex items-start gap-2 text-xs text-amber-300">
                      <Trophy className="mt-px size-3.5 shrink-0" /> {p.award}
                    </p>
                  )}
                  <h3 className="text-2xl font-semibold tracking-tight text-white">{p.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-neutral-400">{p.blurb}</p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {p.stack.map((s) => (
                      <Tag key={s}>{s}</Tag>
                    ))}
                  </div>
                  <div className="mt-auto flex gap-5 pt-8 text-sm">
                    <a href={p.repo} {...ext} className="inline-flex items-center gap-1.5 text-white hover:underline">
                      <GithubIcon className="size-4" /> Source <ArrowUpRight className="size-3.5" />
                    </a>
                    {p.site && (
                      <a href={p.site} {...linkProps(p.site)} className="inline-flex items-center gap-1.5 text-white hover:underline">
                        <Globe className="size-4" /> Website <ArrowUpRight className="size-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              </MagicCard>
              {p.featured && <ShineBorder className="z-50" shineColor={["#a78bfa", "#38bdf8"]} duration={10} />}
            </BlurFade>
          ))}
        </div>
        <BlurFade inView>
          <a
            href={`${profile.github}?tab=repositories`}
            {...ext}
            className="mt-8 inline-flex items-center gap-1.5 text-sm text-neutral-400 transition-colors hover:text-white"
          >
            More on GitHub <ArrowUpRight className="size-3.5" />
          </a>
        </BlurFade>
      </Section>

      {/* About */}
      <Section id="about" label="02 — About" title="A bit about me">
        <div className="grid gap-4 lg:grid-cols-5">
          <BlurFade inView className="lg:col-span-2">
            <div className="relative h-full overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 p-6 sm:p-8">
              <GraduationCap className="size-6 text-white" />
              <h3 className="mt-5 text-2xl font-semibold tracking-tight text-white">{profile.school}</h3>
              <p className="mt-1 text-neutral-400">
                {profile.degree} · {profile.grad}
              </p>
              <p className="mt-8 font-mono text-xs tracking-widest text-neutral-500 uppercase">Right now</p>
              <ul className="mt-3 space-y-2 text-sm text-neutral-300">
                {now.map((n) => (
                  <li key={n} className="flex gap-2.5">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-neutral-500" />
                    {n}
                  </li>
                ))}
              </ul>
              <BorderBeam size={120} duration={10} colorFrom="#a78bfa" colorTo="#38bdf8" />
            </div>
          </BlurFade>
          <BlurFade inView delay={0.1} className="lg:col-span-3">
            <div className="h-full rounded-2xl border border-white/10 bg-neutral-950 p-6 sm:p-8">
              <dl className="space-y-6">
                {Object.entries(skills).map(([group, items]) => (
                  <div key={group}>
                    <dt className="font-mono text-xs tracking-widest text-neutral-500 uppercase">{group}</dt>
                    <dd className="mt-3 flex flex-wrap gap-1.5">
                      {items.map((s) => (
                        <Tag key={s}>{s}</Tag>
                      ))}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </BlurFade>
        </div>
      </Section>

      {/* Contact */}
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 mask-[radial-gradient(60%_60%_at_50%_45%,black,transparent)]" aria-hidden="true">
          <AnimatedGridPattern numSquares={24} maxOpacity={0.12} duration={3} className="fill-white/20 stroke-white/10" />
          <Meteors number={12} />
        </div>
      <Section id="contact" label="03 — Contact" title="Let's build something">
        <BlurFade inView>
          <p className="max-w-xl text-lg text-neutral-400">
            I'm looking for Summer 2027 software engineering internships. The fastest way to reach me is email.
          </p>
          <a
            href={`mailto:${profile.email}`}
            className="mt-8 inline-block text-2xl font-medium tracking-tight break-all text-white underline decoration-white/30 underline-offset-8 transition-colors hover:decoration-white sm:text-4xl"
          >
            {profile.email}
          </a>
        </BlurFade>
        <footer className="mt-24 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono text-xs text-neutral-500">
          <span>
            © {new Date().getFullYear()} {profile.name}
          </span>
          <span className="flex gap-5">
            <a href={profile.github} {...ext} className="hover:text-white">
              GitHub
            </a>
            {profile.website && (
              <a href={profile.website} {...ext} className="hover:text-white">
                Website
              </a>
            )}
            <a href={`mailto:${profile.email}`} className="hover:text-white">
              Email
            </a>
          </span>
        </footer>
      </Section>
      </div>

      {/* Dock nav */}
      <nav aria-label="Primary" className="fixed inset-x-0 bottom-5 z-50 flex justify-center">
        <Dock direction="middle" iconSize={40} iconMagnification={54} className="mt-0 h-14 gap-1.5 rounded-full border-white/10 bg-neutral-950/80 px-2 shadow-2xl shadow-black">
          {[
            { href: "#top", label: "Home", icon: Home },
            { href: "#projects", label: "Projects", icon: FolderGit2 },
            { href: "#about", label: "About", icon: User },
            { href: profile.github, label: "GitHub", icon: GithubIcon, external: true },
            ...(profile.website ? [{ href: profile.website, label: "Website", icon: Globe, external: true }] : []),
            { href: `mailto:${profile.email}`, label: "Email", icon: Mail },
          ].map(({ href, label, icon: Icon, external }) => (
            <DockIcon key={label} className="bg-white/5 p-0! text-neutral-300 transition-colors hover:bg-white/15 hover:text-white [&>div]:size-full">
              <a
                href={href}
                aria-label={label}
                title={label}
                {...(external ? ext : {})}
                className="flex size-full items-center justify-center"
              >
                <Icon className="size-[44%]" />
              </a>
            </DockIcon>
          ))}
        </Dock>
      </nav>
    </main>
    </MotionConfig>
  )
}
