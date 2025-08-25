import { MigrationInterface, QueryRunner } from "typeorm";

export class Init1710000000000 implements MigrationInterface {
    name = 'Init1710000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);

        await queryRunner.query(`CREATE TYPE "public"."customers_role_enum" AS ENUM('ADMIN', 'CLIENT')`);
        await queryRunner.query(`CREATE TABLE "customers" (
            "id" uuid NOT NULL DEFAULT gen_random_uuid(),
            "name" text NOT NULL,
            "email" text NOT NULL,
            "password_hash" text NOT NULL,
            "role" "public"."customers_role_enum" NOT NULL DEFAULT 'CLIENT',
            "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
            CONSTRAINT "UQ_customers_email" UNIQUE ("email"),
            CONSTRAINT "PK_customers_id" PRIMARY KEY ("id")
        )`);

        await queryRunner.query(`CREATE TABLE "favorites" (
            "id" uuid NOT NULL DEFAULT gen_random_uuid(),
            "customer_id" uuid NOT NULL,
            "product_id" integer NOT NULL,
            "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
            CONSTRAINT "PK_favorites_id" PRIMARY KEY ("id"),
            CONSTRAINT "FK_favorites_customer" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        )`);

        await queryRunner.query(`CREATE UNIQUE INDEX "uq_fav_customer_product" ON "favorites" ("customer_id", "product_id")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."uq_fav_customer_product"`);
        await queryRunner.query(`DROP TABLE "favorites"`);
        await queryRunner.query(`DROP TABLE "customers"`);
        await queryRunner.query(`DROP TYPE "public"."customers_role_enum"`);
    }
}
