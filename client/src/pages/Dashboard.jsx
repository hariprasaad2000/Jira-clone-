import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { api, getUserId } from "../api.js"

export default function Dashboard() {
    const navigate = useNavigate()
    const [orgs, setOrgs] = useState(null)
    const [title, setTitle] = useState("")
    const [description, setDescription] = useState("")
    const [busy, setBusy] = useState(false)
    const [loadError, setLoadError] = useState("")
    const [formError, setFormError] = useState("")

    useEffect(() => {
        api.myOrgs().then(setOrgs).catch((err) => setLoadError(err.message))
    }, [])

    async function createOrg(e) {
        e.preventDefault()
        if (!title.trim()) return
        setBusy(true)
        setFormError("")
        try {
            const { id } = await api.createOrg(title.trim(), description.trim())
            navigate("/org/" + id)
        } catch (err) {
            setFormError(err.message)
            setBusy(false)
        }
    }

    return (
        <div className="split">
            <section>
                <h1>Your organizations</h1>
                {loadError && <p className="error" role="alert">{loadError}</p>}
                {!orgs && !loadError && <p className="muted">Loading…</p>}
                {orgs?.length === 0 && (
                    <p className="empty">You're not in any organization yet. Create one, or ask an admin to add you.</p>
                )}
                <ul className="rows">
                    {orgs?.map((org) => (
                        <li key={org._id}>
                            <Link to={"/org/" + org._id}>
                                <span>
                                    <strong>{org.title}</strong>
                                    {org.description && <span className="muted">{org.description}</span>}
                                </span>
                                <span className="role">{org.admin === getUserId() ? "Admin" : "Member"}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </section>

            <aside className="panel">
                <h2>New organization</h2>
                <form onSubmit={createOrg}>
                    <label htmlFor="org-title">Name</label>
                    <input id="org-title" required value={title} onChange={(e) => setTitle(e.target.value)} />
                    <label htmlFor="org-description">Description (optional)</label>
                    <input id="org-description" value={description} onChange={(e) => setDescription(e.target.value)} />
                    {formError && <p className="error" role="alert">{formError}</p>}
                    <button disabled={busy}>Create organization</button>
                </form>
            </aside>
        </div>
    )
}
