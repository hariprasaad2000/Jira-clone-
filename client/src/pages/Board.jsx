import { useCallback, useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import { api } from "../api.js"
import AddForm from "../AddForm.jsx"

// status values match the ones the server stores
const COLUMNS = [
    { status: "up next", title: "Up next", className: "next", move: "Start" },
    { status: "in progress", title: "In progress", className: "progress", move: "Mark done" },
    { status: "done", title: "Done", className: "done" }
]

export default function Board() {
    const { orgId, boardId } = useParams()
    const [org, setOrg] = useState(null)
    const [board, setBoard] = useState(null)
    const [issues, setIssues] = useState(null)
    const [movingId, setMovingId] = useState(null)
    const [error, setError] = useState("")

    const loadIssues = useCallback(() => api.issues(boardId).then(setIssues), [boardId])

    useEffect(() => {
        async function load() {
            const foundOrg = (await api.myOrgs()).find((o) => o._id === orgId)
            const foundBoard = foundOrg && (await api.boards(orgId)).find((b) => b._id === boardId)
            if (!foundBoard) throw new Error("This board doesn't exist, or you don't have access to it.")
            setOrg(foundOrg)
            setBoard(foundBoard)
            await loadIssues()
        }
        load().catch((err) => setError(err.message))
    }, [orgId, boardId, loadIssues])

    async function addIssue(title) {
        await api.createIssue(boardId, title)
        await loadIssues()
    }

    async function advance(issueId) {
        setMovingId(issueId)
        setError("")
        try {
            await api.advanceIssue(issueId)
            await loadIssues()
        } catch (err) {
            setError(err.message)
        } finally {
            setMovingId(null)
        }
    }

    return (
        <>
            <nav className="crumbs">
                <Link to="/">Organizations</Link>
                {org && <> / <Link to={"/org/" + orgId}>{org.title}</Link></>}
            </nav>
            {error && <p className="error" role="alert">{error}</p>}
            {!board && !error && <p className="muted">Loading…</p>}

            {board && (
                <>
                    <div className="board-head">
                        <h1>{board.board}</h1>
                        <AddForm label="Issue title" placeholder="What needs doing?" button="Add issue" onAdd={addIssue} />
                    </div>

                    <div className="kanban">
                        {COLUMNS.map((col) => {
                            const cards = issues?.filter((i) => i.status === col.status) ?? []
                            return (
                                <section key={col.status} className={"column " + col.className}>
                                    <h2>{col.title} <span>{cards.length}</span></h2>
                                    {issues && cards.length === 0 && <p className="muted">Nothing here</p>}
                                    <ul>
                                        {cards.map((issue) => (
                                            <li key={issue._id} className="card">
                                                <p>{issue.title}</p>
                                                {col.move && (
                                                    <button
                                                        className="quiet"
                                                        aria-label={`${col.move}: ${issue.title}`}
                                                        disabled={movingId !== null}
                                                        onClick={() => advance(issue._id)}
                                                    >
                                                        {col.move}
                                                    </button>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )
                        })}
                    </div>
                </>
            )}
        </>
    )
}
