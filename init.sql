CREATE ROLE app LOGIN PASSWORD 'app';

-- "app" can log in, but the first query of PostgresDriver.connect() fails.
-- A statement timeout or a failover at that moment has the same effect.
REVOKE EXECUTE ON FUNCTION pg_catalog.version() FROM PUBLIC;
