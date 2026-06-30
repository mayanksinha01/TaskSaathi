# docker/

Supporting files for the containerized stack.

- `postgres/init.sql` — runs once on first Postgres start; enables the
  `pgvector` extension.

The service images live next to their code (`frontend/Dockerfile`,
`backend/Dockerfile`) and are orchestrated by the root `docker-compose.yml`.
