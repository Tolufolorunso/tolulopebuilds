CREATE TABLE "prospects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"business_name" text NOT NULL,
	"category" text NOT NULL,
	"location_query" text NOT NULL,
	"address" text,
	"maps_url" text,
	"website_url" text,
	"normalized_domain" text,
	"phone" text,
	"email" text,
	"has_website" boolean DEFAULT false NOT NULL,
	"website_signals" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"opportunity_summary" text,
	"recommended_service" text,
	"fit_score" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'discovered' NOT NULL,
	"whatsapp_draft" text,
	"email_subject_draft" text,
	"email_body_draft" text,
	"admin_notes" text,
	"last_contacted_at" timestamp with time zone,
	"last_contact_channel" text,
	"converted_enquiry_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "prospects_status_check" CHECK ("prospects"."status" in ('discovered', 'draft_ready', 'contacted', 'replied', 'converted', 'skipped')),
	CONSTRAINT "prospects_fit_score_check" CHECK ("prospects"."fit_score" >= 0 and "prospects"."fit_score" <= 100)
);
--> statement-breakpoint
ALTER TABLE "prospects" ADD CONSTRAINT "prospects_converted_enquiry_id_enquiries_id_fk" FOREIGN KEY ("converted_enquiry_id") REFERENCES "public"."enquiries"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "prospects_category_idx" ON "prospects" USING btree ("category");--> statement-breakpoint
CREATE INDEX "prospects_status_idx" ON "prospects" USING btree ("status");--> statement-breakpoint
CREATE INDEX "prospects_maps_url_idx" ON "prospects" USING btree ("maps_url");--> statement-breakpoint
CREATE INDEX "prospects_normalized_domain_idx" ON "prospects" USING btree ("normalized_domain");--> statement-breakpoint
CREATE INDEX "prospects_created_at_idx" ON "prospects" USING btree ("created_at");
--> statement-breakpoint
ALTER TABLE "public"."prospects" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
REVOKE ALL ON TABLE "public"."prospects" FROM anon, authenticated;
