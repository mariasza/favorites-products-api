# AIQ Favorites API

API RESTful para gerenciar **clientes** e **produtos favoritos**, integrada à FakeStore API.  
Stack: **NestJS + PostgreSQL + TypeORM + Redis + JWT + Swagger + Throttler**.

## Arquitetura
```
src/
  common/            # decorators, guards, dtos comuns
  infra/             # database (TypeORM) e redis
  modules/
    auth/            # signup/login + JWT
    customers/       # CRUD admin de clientes
    favorites/       # /me/favorites com paginação
    products/        # integração FakeStore + cache Redis
  app.module.ts
  main.ts
```

## Como rodar
```bash
docker compose up -d
cp .env.example .env
npm i
npm run migration:run
npm run seed:admin   # opcional
npm run start:dev
# http://localhost:3000/docs
```

## Endpoints
- Auth: `POST /auth/signup`, `POST /auth/login`
- Clientes (ADMIN): CRUD em `/customers`
- Favoritos (CLIENT): `GET /me/favorites?page=&limit=`, `POST /me/favorites`, `DELETE /me/favorites/:productId`

## Makefile
```
make up | make migrate | make seed | make dev | make test | make e2e | make fmt | make lint
```

## CI
Workflow GitHub Actions com Postgres+Redis e etapas de build, migrations, testes e2e.
