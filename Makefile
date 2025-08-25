.PHONY: up down logs migrate seed start dev test e2e lint fmt ci

up:
	docker compose up -d

down:
	docker compose down -v

logs:
	docker compose logs -f

migrate:
	npm run migration:run

seed:
	npm run seed:admin

dev:
	npm run start:dev

start:
	npm run start

test:
	npm test

e2e:
	npm run test:e2e

lint:
	npm run lint

fmt:
	npm run format

ci: up migrate test e2e
