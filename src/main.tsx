import { lazy, StrictMode, Suspense } from "react"
import { createRoot } from "react-dom/client"
import App from "./App"
import "./index.css"

// ponytail: four pages, so the "router" is a path lookup (vercel.json rewrites these paths to
// index.html). Add a real router when pages need params or nesting.
const pages: Record<string, ReturnType<typeof lazy>> = {
  "/lunaide": lazy(() => import("./LunaIDE")),
  "/lunetest": lazy(() => import("./LuneTest")),
  "/lunetest/docs": lazy(() => import("./LuneTestDocs")),
}
const Page = pages[location.pathname.replace(/\/+$/, "")]

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {Page ? (
      <Suspense fallback={null}>
        <Page />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
