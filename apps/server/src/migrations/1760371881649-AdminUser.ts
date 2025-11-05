import * as bcrypt from "bcryptjs";
import { MigrationInterface, QueryRunner } from "typeorm";

export class AdminUser1760371881649 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(
        `INSERT INTO "user" ("username", "password", "isSuperUser") VALUES ('admin', '${await bcrypt.hash('admin', 10)}', true)`
      )
    }

    public async down(): Promise<void> {
      return;
    }

}
