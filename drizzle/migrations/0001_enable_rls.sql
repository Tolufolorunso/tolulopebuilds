ALTER TABLE "public"."admin_users" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."audit_events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."enquiries" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."projects" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."services" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "public"."site_settings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
REVOKE ALL ON TABLE "public"."admin_users" FROM anon, authenticated;--> statement-breakpoint
REVOKE ALL ON TABLE "public"."audit_events" FROM anon, authenticated;--> statement-breakpoint
REVOKE ALL ON TABLE "public"."enquiries" FROM anon, authenticated;--> statement-breakpoint
REVOKE ALL ON TABLE "public"."projects" FROM anon, authenticated;--> statement-breakpoint
REVOKE ALL ON TABLE "public"."services" FROM anon, authenticated;--> statement-breakpoint
REVOKE ALL ON TABLE "public"."site_settings" FROM anon, authenticated;
