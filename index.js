const { Client } = require("pg")
const { DataSource } = require("typeorm")

const server = { host: "localhost", port: 55432, database: "postgres" }
// longer than the 10 s after which pg closes an idle pooled connection
const WAIT_MS = 12_000

async function main() {
    const dataSource = new DataSource({
        type: "postgres",
        ...server,
        username: "app",
        password: "app",
    })

    for (let attempt = 1; attempt <= 5; attempt++) {
        await dataSource
            .initialize()
            .catch((error) => console.log(`initialize() #${attempt}: ${error.message}`))
    }
    await dataSource
        .destroy()
        .catch((error) => console.log(`destroy(): ${error.message}`))

    await new Promise((resolve) => setTimeout(resolve, WAIT_MS))

    const observer = new Client({ ...server, user: "postgres", password: "postgres" })
    await observer.connect()
    const { rows } = await observer.query(
        "SELECT count(*)::int AS open FROM pg_stat_activity WHERE usename = 'app'",
    )
    await observer.end()

    console.log(`connections still open: ${rows[0].open} (expected 0)`)
    process.exit(rows[0].open === 0 ? 0 : 1)
}

main()
