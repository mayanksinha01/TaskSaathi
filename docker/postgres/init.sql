-- Postgres initialization for Prodigy AI.
-- Runs once on first container start (empty data directory).
-- Enables the pgvector extension so embedding columns can be added later.
CREATE EXTENSION IF NOT EXISTS vector;
