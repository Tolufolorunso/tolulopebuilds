CREATE UNIQUE INDEX IF NOT EXISTS "prospects_maps_url_unique_idx" ON "prospects" USING btree ("maps_url") WHERE "prospects"."maps_url" is not null;--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "prospects_normalized_domain_unique_idx" ON "prospects" USING btree ("normalized_domain") WHERE "prospects"."normalized_domain" is not null;
