// Vercel function: GET /api/pinned -> the repos pinned on the GitHub profile, in pinned order,
// shaped like the Project type in src/content.ts.
//
// With a GITHUB_TOKEN env var it asks GitHub's GraphQL API (the only official source of pins).
// Without one it reads the pins off the public profile page, so it works with no setup.
// ponytail: the no-token path parses GitHub's HTML and breaks if they rename those classes;
// the site then falls back to content.ts. Set GITHUB_TOKEN to stop depending on it.
const LOGIN = "AustinBarikdar"

const QUERY = `query($login: String!) {
  user(login: $login) {
    pinnedItems(first: 6, types: REPOSITORY) {
      nodes { ... on Repository {
        name description url homepageUrl isPrivate
        languages(first: 4, orderBy: { field: SIZE, direction: DESC }) { nodes { name } }
      } }
    }
  }
}`

async function fromGraphql(token) {
  const gh = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", "User-Agent": "portfolio" },
    body: JSON.stringify({ query: QUERY, variables: { login: LOGIN } }),
  })
  const body = await gh.json()
  return body.data.user.pinnedItems.nodes
    .filter((r) => r && !r.isPrivate)
    .map((r) => ({
      name: r.name,
      blurb: r.description ?? "",
      stack: r.languages.nodes.map((l) => l.name),
      repo: r.url,
      ...(r.homepageUrl ? { site: r.homepageUrl } : {}),
    }))
}

const ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" }
const text = (s) => (s ?? "").replace(/&(amp|lt|gt|quot|#39);/g, (e) => ENTITIES[e]).trim()

export function parseProfile(html) {
  return html
    .split("pinned-item-list-item-content")
    .slice(1)
    .map((chunk) => {
      const path = chunk.match(/href="\/([\w.-]+\/[\w.-]+)"/)?.[1]
      if (!path) return null
      const lang = chunk.match(/itemprop="programmingLanguage">([^<]+)</)?.[1]
      return {
        name: path.split("/")[1],
        blurb: text(chunk.match(/pinned-item-desc[^>]*>([^<]*)</)?.[1]),
        stack: lang ? [text(lang)] : [],
        repo: `https://github.com/${path}`,
      }
    })
    .filter(Boolean)
}

async function fromProfilePage() {
  const page = await fetch(`https://github.com/${LOGIN}`, { headers: { "User-Agent": "Mozilla/5.0 portfolio" } })
  if (!page.ok) throw new Error(`profile page ${page.status}`)
  return parseProfile(await page.text())
}

export default async function handler(req, res) {
  try {
    const token = process.env.GITHUB_TOKEN
    const projects = token ? await fromGraphql(token) : await fromProfilePage()
    if (projects.length === 0) throw new Error("no pins found")
    // Cache at Vercel's edge for an hour; new pins show up within that window.
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400")
    res.status(200).json(projects)
  } catch {
    res.status(502).json({ error: "Could not load pinned repos" })
  }
}
