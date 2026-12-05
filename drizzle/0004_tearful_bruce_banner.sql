CREATE TYPE "public"."ticket_priority" AS ENUM('low', 'medium', 'high');--> statement-breakpoint
CREATE TYPE "public"."ticket_status" AS ENUM('OPEN', 'IN_PROGRESS', 'DONE');--> statement-breakpoint
DROP INDEX "job_role_company_name_unique";--> statement-breakpoint
DROP INDEX "sector_company_name_unique";--> statement-breakpoint
ALTER TABLE "ticket" ALTER COLUMN "status" SET DATA TYPE "public"."ticket_status" USING "status"::"public"."ticket_status";--> statement-breakpoint
ALTER TABLE "ticket" ALTER COLUMN "priority" SET DATA TYPE "public"."ticket_priority" USING "priority"::"public"."ticket_priority";--> statement-breakpoint
CREATE UNIQUE INDEX "job_role_company_name_unique" ON "job_role" USING btree ("company_id",lower("name"));--> statement-breakpoint
CREATE UNIQUE INDEX "sector_company_name_unique" ON "sector" USING btree ("company_id",lower("name"));