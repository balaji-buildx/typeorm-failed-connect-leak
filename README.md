# TypeORM: failed `initialize()` leaves its connection open

When a driver opens its pool and a later step of `connect()` fails, `DataSource.initialize()` rejects without closing the pool. `destroy()` can't close it either, because the data source never initialized. Every retry leaves one more connection open on the server.

## Run

Needs Docker and Node.js.

```sh
npm install
docker compose up -d --wait
npm start
docker compose down -v
```

`init.sql` creates a user that can log in but can't run `SELECT version()`, the first query `PostgresDriver.connect()` makes. The script calls `initialize()` 5 times, waits 12 seconds (longer than the 10 seconds `pg` keeps an idle connection), then counts that user's connections in `pg_stat_activity`.

## Output with TypeORM 1.1.4

```
initialize() #1: permission denied for function version
initialize() #2: permission denied for function version
initialize() #3: permission denied for function version
initialize() #4: permission denied for function version
initialize() #5: permission denied for function version
destroy(): Cannot execute operation because connection is not yet established.
connections still open: 5 (expected 0)
```
