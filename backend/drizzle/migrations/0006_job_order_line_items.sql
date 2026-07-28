CREATE TABLE IF NOT EXISTS "service_line_item" (
	"service_line_item_id" serial PRIMARY KEY NOT NULL,
	"service_id" integer,
	"service_type_id" integer,
	"name" varchar,
	"unit_price" real,
	"quantity" integer NOT NULL,
	"line_total" real,
	"created_at" timestamp DEFAULT now(),
	"last_updated" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "service" ADD COLUMN "device_type" varchar;--> statement-breakpoint
ALTER TABLE "service" ADD COLUMN "issue_description" varchar(1000);--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "service_line_item" ADD CONSTRAINT "service_line_item_service_id_service_service_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."service"("service_id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "service_line_item" ADD CONSTRAINT "service_line_item_service_type_id_service_Type_service_type_id_fk" FOREIGN KEY ("service_type_id") REFERENCES "public"."service_Type"("service_type_id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
