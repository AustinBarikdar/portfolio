import path from "path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"

// @ts-expect-error plain JS Vercel function, no types
import pinned from "./api/pinned.js"

// Vercel serves api/ in production; this serves the same handler from the dev server.
const devApi: Plugin = {
  name: "dev-api",
  configureServer(server) {
    server.middlewares.use("/api/pinned", (req, res) => {
      const shim = Object.assign(res, {
        status(code: number) {
          res.statusCode = code
          return shim
        },
        json(body: unknown) {
          res.setHeader("Content-Type", "application/json")
          res.end(JSON.stringify(body))
        },
      })
      pinned(req, shim)
    })
  },
}

export default defineConfig({
  plugins: [react(), tailwindcss(), devApi],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
})
