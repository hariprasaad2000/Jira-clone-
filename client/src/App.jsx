import { Link, Navigate, Outlet, Route, Routes, useNavigate } from "react-router-dom"
import { clearSession, getToken } from "./api.js"
import Auth from "./pages/Auth.jsx"
import Dashboard from "./pages/Dashboard.jsx"
import Organization from "./pages/Organization.jsx"
import Board from "./pages/Board.jsx"

// Wraps every page that needs a signed in user
function SignedInLayout() {
    const navigate = useNavigate()

    if (!getToken()) return <Navigate to="/signin" replace />

    function signOut() {
        clearSession()
        navigate("/signin")
    }

    return (
        <>
            <header className="topbar">
                <Link to="/" className="brand">Project Tracker</Link>
                <div className="topbar-user">
                    <span>{localStorage.getItem("username")}</span>
                    <button className="quiet" onClick={signOut}>Sign out</button>
                </div>
            </header>
            <main className="page">
                <Outlet />
            </main>
        </>
    )
}

export default function App() {
    return (
        <Routes>
            <Route path="/signin" element={<Auth key="signin" mode="signin" />} />
            <Route path="/signup" element={<Auth key="signup" mode="signup" />} />
            <Route element={<SignedInLayout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/org/:orgId" element={<Organization />} />
                <Route path="/org/:orgId/board/:boardId" element={<Board />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}
