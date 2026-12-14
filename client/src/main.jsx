import { createRoot } from "react-dom/client"
import { HashRouter } from "react-router-dom"
import App from "./App.jsx"
import "./style.css"

// HashRouter keeps page URLs after the # (/#/org/123), so refreshing works
// without adding any extra routes to Express.
createRoot(document.getElementById("root")).render(
    <HashRouter>
        <App />
    </HashRouter>
)
