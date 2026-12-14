import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

const backend = "http://localhost:3008"
const routes = [
    "/signup",
    "/signin",
    "/my-organization",
    "/onboarding",
    "/add-member-to-organization",
    "/remove-member-from-organization",
    "/board",
    "/issues"
]

export default defineConfig({
    plugins: [react()],
    // Express already serves ../public, so the build goes straight there
    build: { outDir: "../public", emptyOutDir: true },
    // while developing, send API calls to the Express server
    server: { proxy: Object.fromEntries(routes.map((r) => [r, backend])) }
})
