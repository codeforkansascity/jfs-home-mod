import { MigrationInterface, QueryRunner } from "typeorm";

export class Organization1765222898433 implements MigrationInterface {
    name = 'Organization1765222898433'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "organization" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "name" character varying NOT NULL, "description" character varying NOT NULL, "email" character varying NOT NULL, "phone" character varying NOT NULL, "website" character varying, "isActive" boolean NOT NULL DEFAULT true, "serviceTypes" character varying array, "maxIncome" integer, "serviceArea" character varying, CONSTRAINT "PK_472c1f99a32def1b0abb219cd67" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "organization"`);
    }

}
