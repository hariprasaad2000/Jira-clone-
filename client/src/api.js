// Every request to the Express backend goes through here.

export function getToken() {
    return localStorage.getItem("token")
}

// The JWT payload holds the user id. This is only used to decide which
// buttons to show; the server still checks permissions itself.
export function getUserId() {
    try {
        const payload = getToken().split(".")[1].replace(/-/g, "+").replace(/_/g, "/")
        return JSON.parse(atob(payload)).userId
    } catch {
        return null
    }
}

export function saveSession(token, username) {
    localStorage.setItem("token", token)
    localStorage.setItem("username", username)
}

export function clearSession() {
    localStorage.removeItem("token")
    localStorage.removeItem("username")
}

async function request(method, path, { body, params } = {}) {
    const query = params ? "?" + new URLSearchParams(params) : ""
    const headers = {}
    if (body) headers["Content-Type"] = "application/json"
    if (getToken()) headers.token = getToken()

    let res
    try {
        res = await fetch(path + query, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined
        })
    } catch {
        throw new Error("Can't reach the server. Wait a moment and try again.")
    }

    const data = await res.json().catch(() => null)
    if (data?.message === "Token was incorrect") {
        // the saved login is no longer valid, so ask the user to sign in again
        clearSession()
        window.location.hash = "#/signin"
        throw new Error("Please sign in again.")
    }
    if (!res.ok || !data) {
        throw new Error(data?.message?.trim() || `The server had a problem (${res.status}). Try again in a moment.`)
    }
    return data
}

export const api = {
    signup: (username, password) => request("POST", "/signup", { body: { username, password } }),
    signin: (username, password) => request("POST", "/signin", { body: { username, password } }),

    myOrgs: () => request("GET", "/my-organization").then((d) => d.organizations),
    createOrg: (title, description) => request("POST", "/onboarding", { body: { title, description } }),
    // admin only, includes member usernames
    orgDetails: (organizationId) =>
        request("GET", "/onboarding", { params: { organizationId } }).then((d) => d.organizations),

    addMember: (organizationId, memberUserUsername) =>
        request("POST", "/add-member-to-organization", { body: { organizationId, memberUserUsername } }),
    removeMember: (organizationId, memberUserUsername) =>
        request("DELETE", "/remove-member-from-organization", { body: { organizationId, memberUserUsername } }),

    boards: (organizationId) => request("GET", "/board", { params: { organizationId } }).then((d) => d.boards),
    createBoard: (organizationId, board) => request("POST", "/board", { body: { organizationId, board } }),

    issues: (boardId) => request("GET", "/issues", { params: { boardId } }).then((d) => d.issues),
    createIssue: (boardId, title) => request("POST", "/issues", { body: { boardId, title } }),
    moveIssue: (issueId, status) => request("PUT", "/issues", { body: { issueId, status } })
}
