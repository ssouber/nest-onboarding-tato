import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRoleToUsers1797001263396 implements MigrationInterface {
  name = 'AddRoleToUsers1797001263396';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD "role" character varying NOT NULL DEFAULT 'patient'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "role"`);
  }
}
