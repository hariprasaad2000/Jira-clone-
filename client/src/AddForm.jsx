import { useState } from "react"

// One text box and a button. Used to add boards, issues and members.
export default function AddForm({ label, placeholder, button, onAdd }) {
    const [value, setValue] = useState("")
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState("")

    async function submit(e) {
        e.preventDefault()
        if (!value.trim()) return
        setBusy(true)
        setError("")
        try {
            await onAdd(value.trim())
            setValue("")
        } catch (err) {
            setError(err.message)
        } finally {
            setBusy(false)
        }
    }

    return (
        <form className="add-form" onSubmit={submit}>
            <div className="add-row">
                <input
                    aria-label={label}
                    placeholder={placeholder}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                />
                <button disabled={busy || !value.trim()}>{button}</button>
            </div>
            {error && <p className="error" role="alert">{error}</p>}
        </form>
    )
}
