import { useCallback, useEffect, useRef, useState } from "react"
import { DndProvider, useDrag, useDragLayer, useDrop } from "react-dnd"
import { HTML5Backend } from "react-dnd-html5-backend"
import { TouchBackend } from "react-dnd-touch-backend"
import { Link, useParams } from "react-router-dom"
import { api } from "../api.js"
import AddForm from "../AddForm.jsx"

// status values match the ones the server stores
const COLUMNS = [
    { status: "up next", title: "Up next", className: "next", forward: "Start" },
    { status: "in progress", title: "In progress", className: "progress", forward: "Mark done", back: "Move back" },
    { status: "done", title: "Done", className: "done", back: "Reopen" }
]

const columnIndex = (status) => COLUMNS.findIndex((c) => c.status === status)

// Browser drag and drop doesn't work with fingers, so phones use the touch
// version. The short press before a drag starts keeps normal scrolling working.
const isTouch = window.matchMedia("(pointer: coarse)").matches
const dndBackend = isTouch ? TouchBackend : HTML5Backend
const dndOptions = isTouch ? { delayTouchStart: 200, ignoreContextMenu: true } : undefined

export default function Board() {
    const { orgId, boardId } = useParams()
    const [org, setOrg] = useState(null)
    const [board, setBoard] = useState(null)
    const [issues, setIssues] = useState(null)
    const [moving, setMoving] = useState(false)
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

    async function moveTo(issue, status) {
        setMoving(true)
        setError("")
        // show the card in its new column right away, then save
        setIssues((all) => all.map((i) => (i._id === issue._id ? { ...i, status } : i)))
        try {
            await api.moveIssue(issue._id, status)
        } catch (err) {
            setError(err.message)
        }
        // reload so the board always matches what was really saved
        await loadIssues().catch((err) => setError(err.message))
        setMoving(false)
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

                    <DndProvider backend={dndBackend} options={dndOptions}>
                        <div className="kanban">
                            {COLUMNS.map((col) => (
                                <Column
                                    key={col.status}
                                    col={col}
                                    issues={issues?.filter((i) => i.status === col.status)}
                                    moving={moving}
                                    onMove={moveTo}
                                />
                            ))}
                        </div>
                        {isTouch && <TouchPreview />}
                    </DndProvider>
                </>
            )}
        </>
    )
}

function Column({ col, issues, moving, onMove }) {
    const ref = useRef(null)
    const [{ canDrop, isOver }, drop] = useDrop({
        accept: "issue",
        canDrop: (issue) => issue.status !== col.status,
        drop: (issue) => { onMove(issue, col.status) },
        collect: (monitor) => ({ canDrop: monitor.canDrop(), isOver: monitor.isOver() })
    })
    drop(ref)

    const dropClass = canDrop ? (isOver ? " can-drop over" : " can-drop") : ""

    return (
        <section ref={ref} className={"column " + col.className + dropClass}>
            <h2>{col.title} <span>{issues?.length ?? 0}</span></h2>
            {issues?.length === 0 && <p className="muted">{canDrop ? "Drop here" : "Nothing here"}</p>}
            <ul>
                {issues?.map((issue) => (
                    <Card key={issue._id} issue={issue} col={col} moving={moving} onMove={onMove} />
                ))}
            </ul>
        </section>
    )
}

function Card({ issue, col, moving, onMove }) {
    const ref = useRef(null)
    const index = columnIndex(col.status)
    const [{ isDragging }, drag] = useDrag({
        type: "issue",
        item: issue,
        canDrag: !moving,
        collect: (monitor) => ({ isDragging: monitor.isDragging() })
    })
    drag(ref)

    return (
        <li ref={ref} className={"card draggable" + (isDragging ? " dragging" : "")}>
            <p>{issue.title}</p>
            <div className="card-actions">
                {col.forward && (
                    <button
                        className="quiet"
                        aria-label={`${col.forward}: ${issue.title}`}
                        disabled={moving}
                        onClick={() => onMove(issue, COLUMNS[index + 1].status)}
                    >
                        {col.forward}
                    </button>
                )}
                {col.back && (
                    <button
                        className="quiet"
                        aria-label={`${col.back}: ${issue.title}`}
                        disabled={moving}
                        onClick={() => onMove(issue, COLUMNS[index - 1].status)}
                    >
                        {col.back}
                    </button>
                )}
            </div>
        </li>
    )
}

// With a mouse the browser draws the card under the pointer. On touch we draw it.
function TouchPreview() {
    const { issue, offset } = useDragLayer((monitor) => ({
        issue: monitor.getItem(),
        offset: monitor.getSourceClientOffset()
    }))
    if (!issue || !offset) return null

    return (
        <div className="card touch-preview" style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}>
            <p>{issue.title}</p>
        </div>
    )
}
