# Docker Multi-Service Project

React (web) + Express (api) + MongoDB + Redis + Nginx reverse proxy.

## Run
```bash
make up            # builds custom base image, then starts everything
open http://localhost:8080
docker compose ps  # all services should show "healthy"
```
Without make: `docker build -t myapp/node-base:1.0 ./base/node && docker compose up -d --build`

## Requirement map
| Requirement | Where |
|---|---|
| Compose | `docker-compose.yml` |
| Custom base image | `base/node/Dockerfile` (tini + non-root workdir), used by web and api |
| Multi-stage build | `web/Dockerfile` (Node build, then nginx:alpine), `api/Dockerfile` (deps, then runtime) |
| Network | `frontend` (proxy/web/api) and `backend` (api/mongo/redis, internal) |
| Volumes | `mongo_data`, `redis_data` |
| Secrets | `secrets/db_password.txt`, read by Mongo (`_FILE`) and API (`/run/secrets`) |
| Health checks | every service |
| Optimization | alpine images, `.dockerignore`, layer ordering, npm cache mounts, `--omit=dev`, non-root user |
| Log rotation | `x-logging` anchor: json-file, 10m x 3 |

## Test
```bash
curl -X POST localhost:8080/api/items -H 'Content-Type: application/json' -d '{"name":"hello"}'
curl -i localhost:8080/api/items   # X-Cache: MISS, then HIT
docker image ls | grep myapp
```
Change the password in `secrets/db_password.txt` before first run (Mongo stores it in the volume on init; run `docker compose down -v` to reset).
