ALTER TABLE "invite" ADD COLUMN "cancelled_at" timestamp;--> statement-breakpoint
ALTER TABLE "invite" ADD COLUMN "delivery_status" text DEFAULT 'unknown' NOT NULL;--> statement-breakpoint
-- Preserve historical rows and keep only the newest unexpired link per address.
WITH ranked AS (
  SELECT id, expires_at, row_number() OVER (
    PARTITION BY company_id, lower(btrim(email))
    ORDER BY (expires_at > CURRENT_TIMESTAMP) DESC, created_at DESC, id DESC
  ) AS position
  FROM invite WHERE accepted_at IS NULL
)
UPDATE invite SET cancelled_at = CURRENT_TIMESTAMP
FROM ranked WHERE invite.id = ranked.id
  AND (ranked.expires_at <= CURRENT_TIMESTAMP OR ranked.position > 1);
--> statement-breakpoint
CREATE UNIQUE INDEX "invite_pending_email_unique" ON "invite" USING btree ("company_id",lower(btrim("email"))) WHERE "invite"."accepted_at" is null and "invite"."cancelled_at" is null;
