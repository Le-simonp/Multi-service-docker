base:
	docker build -t myapp/node-base:1.0 ./base/node
up: base
	docker compose up -d --build
down:
	docker compose down
logs:
	docker compose logs -f
