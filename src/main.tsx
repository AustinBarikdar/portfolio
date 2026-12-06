import { lazy, StrictMode, Suspense } from "react"
import { createRoot } from "react-dom/client"
import App from "./App"
import "./index.css"

// ponytail: two pages, so the "router" is one path check (vercel.json rewrites /lunetest to index.html).
// Add a real router if a third page shows up.
const LuneTest = lazy(() => import("./LuneTest"))
const isLuneTest = location.pathname.replace(/\/+$/, "") === "/lunetest"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isLuneTest ? (
      <Suspense fallback={null}>
        <LuneTest />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
