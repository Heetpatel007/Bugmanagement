import { MigrationInterface, QueryRunner } from "typeorm";

export class InitWorkItems1757483740847 implements MigrationInterface {
    name = 'InitWorkItems1757483740847'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."work_items_status_enum" AS ENUM('open', 'in_progress', 'resolved', 'closed')`);
        await queryRunner.query(`CREATE TYPE "public"."work_items_priority_enum" AS ENUM('low', 'medium', 'high', 'critical')`);
        await queryRunner.query(`CREATE TYPE "public"."work_items_type_enum" AS ENUM('bug', 'task')`);
        await queryRunner.query(`CREATE TABLE "work_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "title" character varying NOT NULL, "description" character varying, "status" "public"."work_items_status_enum" NOT NULL, "priority" "public"."work_items_priority_enum" NOT NULL DEFAULT 'medium', "assignee" character varying NOT NULL, "labels" text array, "dueDate" TIMESTAMP, "customFields" jsonb, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "createdBy" character varying NOT NULL, "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedBy" character varying NOT NULL, "projectId" uuid NOT NULL, "type" "public"."work_items_type_enum" NOT NULL, CONSTRAINT "PK_afbfa01728533c866eafaf6f160" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "projects" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "projectName" character varying NOT NULL, "teamName" character varying NOT NULL, "description" text, "isActive" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_fe694901c6661550ecc084a1fc8" UNIQUE ("projectName"), CONSTRAINT "PK_6271df0a7aed1d6c0691ce6ac50" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "cognitoSub" character varying NOT NULL, "email" character varying NOT NULL, "role" character varying NOT NULL, CONSTRAINT "UQ_8dae86a9940f71b14c18d868b37" UNIQUE ("cognitoSub"), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "user_projects" ("userId" uuid NOT NULL, "projectId" uuid NOT NULL, CONSTRAINT "PK_ae9ffcf485dae3de74d0ae798ca" PRIMARY KEY ("userId", "projectId"))`);
        await queryRunner.query(`CREATE INDEX "IDX_8f5f60efe1ef2847c1f36302f1" ON "user_projects" ("userId") `);
        await queryRunner.query(`CREATE INDEX "IDX_2320cee7a393cf21d47ce3db75" ON "user_projects" ("projectId") `);
        await queryRunner.query(`ALTER TABLE "work_items" ADD CONSTRAINT "FK_5389d5a18c0058c26f949c3ace7" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "user_projects" ADD CONSTRAINT "FK_8f5f60efe1ef2847c1f36302f1f" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "user_projects" ADD CONSTRAINT "FK_2320cee7a393cf21d47ce3db753" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_projects" DROP CONSTRAINT "FK_2320cee7a393cf21d47ce3db753"`);
        await queryRunner.query(`ALTER TABLE "user_projects" DROP CONSTRAINT "FK_8f5f60efe1ef2847c1f36302f1f"`);
        await queryRunner.query(`ALTER TABLE "work_items" DROP CONSTRAINT "FK_5389d5a18c0058c26f949c3ace7"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_2320cee7a393cf21d47ce3db75"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_8f5f60efe1ef2847c1f36302f1"`);
        await queryRunner.query(`DROP TABLE "user_projects"`);
        await queryRunner.query(`DROP TABLE "users"`);
        await queryRunner.query(`DROP TABLE "projects"`);
        await queryRunner.query(`DROP TABLE "work_items"`);
        await queryRunner.query(`DROP TYPE "public"."work_items_type_enum"`);
        await queryRunner.query(`DROP TYPE "public"."work_items_priority_enum"`);
        await queryRunner.query(`DROP TYPE "public"."work_items_status_enum"`);
    }

}
