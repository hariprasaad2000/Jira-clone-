import { useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { api, getToken, saveSession } from "../api.js"

export default function Auth({ mode }) {
    const isSignup = mode === "signup"
    const navigate = useNavigate()
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [busy, setBusy] = useState(false)
    const [slow, setSlow] = useState(false)
    const [error, setError] = useState("")

    if (getToken()) return <Navigate to="/" replace />

    async function submit(e) {
        e.preventDefault()
        setBusy(true)
        setError("")
        // a sleeping free host can take a while to answer the first request
        const timer = setTimeout(() => setSlow(true), 4000)
        try {
            const name = username.trim()
            if (isSignup) await api.signup(name, password)
            const { token } = await api.signin(name, password)
            saveSession(token, name)
            navigate("/")
        } catch (err) {
            setError(err.message)
            setBusy(false)
        } finally {
            clearTimeout(timer)
            setSlow(false)
        }
    }

    return (
        <div className="auth">
            <section className="auth-intro">
                <p className="brand">Project Tracker</p>
                <h1>See what's next, what's moving and what's done.</h1>
                <div className="auth-columns" aria-hidden="true">
                    <div className="next"><i /><i /><i /></div>
                    <div className="progress"><i /><i /></div>
                    <div className="done"><i /></div>
                </div>
            </section>

            <section className="auth-panel">
                <form onSubmit={submit}>
                    <h2>{isSignup ? "Create your account" : "Sign in"}</h2>

                    <label htmlFor="username">Username</label>
                    <input
                        id="username"
                        autoComplete="username"
                        autoCapitalize="none"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />

                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        type="password"
                        autoComplete={isSignup ? "new-password" : "current-password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    {error && <p className="error" role="alert">{error}</p>}
                    {slow && <p className="muted" role="status">The server may be waking up. This can take up to a minute.</p>}

                    <button disabled={busy}>
                        {busy ? "One moment…" : isSignup ? "Create account" : "Sign in"}
                    </button>

                    <p className="muted">
                        {isSignup ? "Already have an account? " : "New here? "}
                        <Link to={isSignup ? "/signin" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link>
                    </p>
                </form>
            </section>
        </div>
    )
}
