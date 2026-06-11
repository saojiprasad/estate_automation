# Docker Notes

The root `docker-compose.yml` starts:

```text
frontend
backend
postgres
n8n
```

PostgreSQL and n8n data are stored in named Docker volumes.

Run on the target machine:

```bash
cp .env.example .env
docker compose up --build
```

