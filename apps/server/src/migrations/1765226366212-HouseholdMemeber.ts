import { MigrationInterface, QueryRunner } from "typeorm";

export class HouseholdMemeber1765226366212 implements MigrationInterface {
    name = 'HouseholdMemeber1765226366212'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "household_member" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "name" character varying NOT NULL, "dateOfBirth" date NOT NULL, "applicationId" uuid NOT NULL, CONSTRAINT "PK_84e1d1f2553646d38e7c8b72a10" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "household_member" ADD CONSTRAINT "FK_bac48c2599f8cbfafa9609171c3" FOREIGN KEY ("applicationId") REFERENCES "application"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "household_member" DROP CONSTRAINT "FK_bac48c2599f8cbfafa9609171c3"`);
        await queryRunner.query(`DROP TABLE "household_member"`);
    }

}
