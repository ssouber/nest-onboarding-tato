import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMedicationsTable1796900952169 implements MigrationInterface {
  name = 'CreateMedicationsTable1796900952169';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "medications" ("id" SERIAL NOT NULL, "user_id" integer NOT NULL, "name" character varying NOT NULL, "rxcui" character varying, "dosage" character varying NOT NULL, "frequency_hours" integer NOT NULL, "starts_on" date NOT NULL, "ends_on" date, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, CONSTRAINT "PK_cdee49fe7cd79db13340150d356" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "medications" ADD CONSTRAINT "FK_3e8541ed0c975ed90ca265bb468" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "medications" DROP CONSTRAINT "FK_3e8541ed0c975ed90ca265bb468"`,
    );
    await queryRunner.query(`DROP TABLE "medications"`);
  }
}
