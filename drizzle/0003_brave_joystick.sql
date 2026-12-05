DROP INDEX "invite_token_idx";--> statement-breakpoint
CREATE UNIQUE INDEX "invite_token_unique" ON "invite" USING btree ("token");--> statement-breakpoint
CREATE INDEX "invite_company_idx" ON "invite" USING btree ("company_id");--> statement-breakpoint
CREATE UNIQUE INDEX "sector_company_name_unique" ON "sector" USING btree ("company_id","name");--> statement-breakpoint
CREATE INDEX "ticket_assignment_user_idx" ON "ticket_assignment" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "ticket_company_created_idx" ON "ticket" USING btree ("company_id","created_at");--> statement-breakpoint
CREATE INDEX "ticket_company_status_created_idx" ON "ticket" USING btree ("company_id","status","created_at");--> statement-breakpoint
CREATE INDEX "ticket_company_created_by_created_idx" ON "ticket" USING btree ("company_id","created_by_id","created_at");--> statement-breakpoint
CREATE INDEX "ticket_company_sector_idx" ON "ticket" USING btree ("company_id","sector_id");--> statement-breakpoint
CREATE INDEX "ticket_company_finished_idx" ON "ticket" USING btree ("company_id","finished_at");--> statement-breakpoint
CREATE INDEX "user_company_created_idx" ON "user" USING btree ("company_id","created_at");--> statement-breakpoint
CREATE INDEX "user_company_role_active_idx" ON "user" USING btree ("company_id","role_id","is_active");--> statement-breakpoint
CREATE INDEX "user_sector_active_idx" ON "user" USING btree ("sector_id","is_active");