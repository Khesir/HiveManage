CREATE TABLE IF NOT EXISTS "notification" (
	"notification_id" serial PRIMARY KEY NOT NULL,
	"title" varchar(255) NOT NULL,
	"message" varchar(1000),
	"type" varchar(255),
	"created_at" timestamp DEFAULT now(),
	"last_updated" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "notification_recipient" (
	"notification_recipient_id" serial PRIMARY KEY NOT NULL,
	"notification_id" integer,
	"employee_id" integer,
	"read_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"last_updated" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "notification_recipient" ADD CONSTRAINT "notification_recipient_notification_id_notification_notification_id_fk" FOREIGN KEY ("notification_id") REFERENCES "public"."notification"("notification_id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
--> statement-breakpoint
DO $$ BEGIN
 ALTER TABLE "notification_recipient" ADD CONSTRAINT "notification_recipient_employee_id_employee_employee_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."employee"("employee_id") ON DELETE no action ON UPDATE no action;
EXCEPTION
 WHEN duplicate_object THEN null;
END $$;
