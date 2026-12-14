import { useCallback, useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { api, getUserId } from "../api.js"
import AddForm from "../AddForm.jsx"

export default function Organization() {
    const { orgId } = useParams()
    const [org, setOrg] = useState(null)
    const [boards, setBoards] = useState(null)
    const [error, setError] = useState("")

    const loadBoards = useCallback(() => api.boards(orgId).then(setBoards), [orgId])

    useEffect(() => {
        async function load() {
            // look the org up in the user's own list first, so a wrong link never reaches the other routes
            const found = (await api.myOrgs()).find((o) => o._id === orgId)
            if (!found) throw new Error("This organization doesn't exist, or you're not a member of it.")
            setOrg(found)
            await loadBoards()
        }
        load().catch((err) => setError(err.message))
    }, [orgId, loadBoards])

    async function addBoard(name) {
        await api.createBoard(orgId, name)
        await loadBoards()
    }

    const isAdmin = org?.admin === getUserId()

    return (
        <>
            <nav className="crumbs"><Link to="/">Organizations</Link></nav>
            {error && <p className="error" role="alert">{error}</p>}
            {!org && !error && <p className="muted">Loading…</p>}

            {org && (
                <div className="split">
                    <section>
                        <h1>{org.title}</h1>
                        {org.description && <p className="muted lead">{org.description}</p>}

                        <h2>Boards</h2>
                        <AddForm label="Board name" placeholder="Board name" button="Create board" onAdd={addBoard} />
                        {boards?.length === 0 && <p className="empty">No boards yet. Create one to start adding issues.</p>}
                        <ul className="rows">
                            {boards?.map((b) => (
                                <li key={b._id}>
                                    <Link to={`/org/${orgId}/board/${b._id}`}><strong>{b.board}</strong></Link>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <aside className="panel">
                        <h2>Members</h2>
                        {isAdmin
                            ? <Members orgId={orgId} />
                            : <p className="muted">Only the admin can see and manage members.</p>}
                    </aside>
                </div>
            )}
        </>
    )
}

function Members({ orgId }) {
    const [members, setMembers] = useState(null)
    const [error, setError] = useState("")

    const load = useCallback(() => api.orgDetails(orgId).then((o) => setMembers(o.members)), [orgId])

    useEffect(() => {
        load().catch((err) => setError(err.message))
    }, [load])

    async function add(username) {
        if (username === localStorage.getItem("username")) throw new Error("You're already the admin.")
        if (members?.some((m) => m.username === username)) throw new Error(`${username} is already a member.`)
        await api.addMember(orgId, username)
        await load()
    }

    async function remove(username) {
        setError("")
        try {
            await api.removeMember(orgId, username)
            await load()
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <>
            <AddForm label="Username to add" placeholder="Username" button="Add" onAdd={add} />
            {error && <p className="error" role="alert">{error}</p>}
            {members?.length === 0 && <p className="muted">No members yet. People need to sign up before you can add them.</p>}
            <ul className="members">
                {members?.map((m) => (
                    <li key={m.id}>
                        <span>{m.username}</span>
                        <button className="quiet danger" aria-label={`Remove ${m.username}`} onClick={() => remove(m.username)}>
                            Remove
                        </button>
                    </li>
                ))}
            </ul>
        </>
    )
}
