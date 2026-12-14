// Settings come from environment variables: Render's Environment tab when
// deployed, or a local .env file (never committed) on your own machine.
try {
    process.loadEnvFile(__dirname + "/.env")
} catch (e) {
    // no .env file, so use the variables that are already set
}

if (!process.env.JWT_SECRET){
    console.error("JWT_SECRET is not set. Add it to .env, or to Environment on Render.")
    process.exit(1)
}

module.exports = {
    JWT_SECRET: process.env.JWT_SECRET
}
