CREATE TABLE IF NOT EXISTS "product_location_stock" (
	"product_location_stock_id" serial PRIMARY KEY NOT NULL,
	"product_id" integer,
	"location_id" integer,
	"total_quantity" integer DEFAULT 0 NOT NULL,
	"sale_quantity" integer DEFAULT 0,
	"service_quantity" integer DEFAULT 0,
	"rent_quantity" integer DEFAULT 0,
	"damage_quantity" integer DEFAULT 0,
	"sold_quantity" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	"last_updated" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "product_location_stock" ADD CONSTRAINT "product_location_stock_product_id_product_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("product_id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "product_location_stock" ADD CONSTRAINT "product_location_stock_location_id_location_location_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."location"("location_id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
