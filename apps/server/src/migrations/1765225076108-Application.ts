import { MigrationInterface, QueryRunner } from "typeorm";

export class Application1765225076108 implements MigrationInterface {
    name = 'Application1765225076108'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."application_status_enum" AS ENUM('submitted', 'under_review', 'matched', 'contacted', 'completed')`);
        await queryRunner.query(`CREATE TABLE "application" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "firstName" character varying NOT NULL, "lastName" character varying NOT NULL, "phone" character varying NOT NULL, "email" character varying NOT NULL, "repairDescription" character varying NOT NULL, "homeOwnership" character varying NOT NULL, "annualIncome" integer NOT NULL, "householdCount" integer NOT NULL, "street" character varying NOT NULL, "addressLine2" character varying, "city" character varying NOT NULL, "state" character varying NOT NULL, "zip" character varying NOT NULL, "status" "public"."application_status_enum" NOT NULL DEFAULT 'submitted', CONSTRAINT "PK_569e0c3e863ebdf5f2408ee1670" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "application_organizations_organization" ("applicationId" uuid NOT NULL, "organizationId" uuid NOT NULL, CONSTRAINT "PK_35f770c6eb09eb59f02af236a25" PRIMARY KEY ("applicationId", "organizationId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_60de4e360a923e6bf0106cac9c" ON "application_organizations_organization" ("applicationId") `);
        await queryRunner.query(`CREATE INDEX "IDX_a33aea7c462a653dcc7be87822" ON "application_organizations_organization" ("organizationId") `);
        await queryRunner.query(`ALTER TABLE "application_organizations_organization" ADD CONSTRAINT "FK_60de4e360a923e6bf0106cac9c8" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "application_organizations_organization" ADD CONSTRAINT "FK_a33aea7c462a653dcc7be878221" FOREIGN KEY ("organizationId") REFERENCES "organization"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "application_organizations_organization" DROP CONSTRAINT "FK_a33aea7c462a653dcc7be878221"`);
        await queryRunner.query(`ALTER TABLE "application_organizations_organization" DROP CONSTRAINT "FK_60de4e360a923e6bf0106cac9c8"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_a33aea7c462a653dcc7be87822"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_60de4e360a923e6bf0106cac9c"`);
        await queryRunner.query(`DROP TABLE "application_organizations_organization"`);
        await queryRunner.query(`DROP TABLE "application"`);
        await queryRunner.query(`DROP TYPE "public"."application_status_enum"`);
    }

}
