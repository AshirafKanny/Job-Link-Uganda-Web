import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_candidate_registrations_review_status" AS ENUM('awaiting-payment', 'awaiting-form', 'submitted', 'in-review', 'needs-correction', 'approved', 'rejected');
  CREATE TYPE "public"."enum_candidate_registrations_payment_status" AS ENUM('pending', 'paid', 'failed', 'reversed');
  CREATE TABLE "candidate_registrations_documents" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"filename" varchar NOT NULL,
  	"content_type" varchar NOT NULL,
  	"size" numeric NOT NULL,
  	"uploaded_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "candidate_registrations_access_log" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"user_id" integer,
  	"action" varchar,
  	"at" timestamp(3) with time zone
  );
  
  CREATE TABLE "candidate_registrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar NOT NULL,
  	"review_status" "enum_candidate_registrations_review_status" DEFAULT 'awaiting-payment' NOT NULL,
  	"message_to_candidate" varchar,
  	"internal_notes" varchar,
  	"full_name" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"email" varchar,
  	"consent" boolean DEFAULT false NOT NULL,
  	"submitted_at" timestamp(3) with time zone,
  	"payment_status" "enum_candidate_registrations_payment_status" DEFAULT 'pending' NOT NULL,
  	"payment_amount" numeric NOT NULL,
  	"payment_currency" varchar DEFAULT 'UGX' NOT NULL,
  	"payment_paid_at" timestamp(3) with time zone,
  	"payment_method" varchar,
  	"payment_account" varchar,
  	"payment_confirmation_code" varchar,
  	"payment_merchant_reference" varchar,
  	"payment_order_tracking_id" varchar,
  	"payment_attempts" numeric DEFAULT 0,
  	"payment_status_description" varchar,
  	"payment_problem" varchar,
  	"payment_last_checked_at" timestamp(3) with time zone,
  	"payment_receipt_emailed_at" timestamp(3) with time zone,
  	"payment_environment" varchar,
  	"access_token_hash" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "candidate_registrations_id" integer;
  ALTER TABLE "candidate_registrations_documents" ADD CONSTRAINT "candidate_registrations_documents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."candidate_registrations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "candidate_registrations_access_log" ADD CONSTRAINT "candidate_registrations_access_log_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "candidate_registrations_access_log" ADD CONSTRAINT "candidate_registrations_access_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."candidate_registrations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "candidate_registrations_documents_order_idx" ON "candidate_registrations_documents" USING btree ("_order");
  CREATE INDEX "candidate_registrations_documents_parent_id_idx" ON "candidate_registrations_documents" USING btree ("_parent_id");
  CREATE INDEX "candidate_registrations_access_log_order_idx" ON "candidate_registrations_access_log" USING btree ("_order");
  CREATE INDEX "candidate_registrations_access_log_parent_id_idx" ON "candidate_registrations_access_log" USING btree ("_parent_id");
  CREATE INDEX "candidate_registrations_access_log_user_idx" ON "candidate_registrations_access_log" USING btree ("user_id");
  CREATE UNIQUE INDEX "candidate_registrations_reference_idx" ON "candidate_registrations" USING btree ("reference");
  CREATE INDEX "candidate_registrations_payment_payment_merchant_referen_idx" ON "candidate_registrations" USING btree ("payment_merchant_reference");
  CREATE INDEX "candidate_registrations_payment_payment_order_tracking_i_idx" ON "candidate_registrations" USING btree ("payment_order_tracking_id");
  CREATE INDEX "candidate_registrations_access_token_hash_idx" ON "candidate_registrations" USING btree ("access_token_hash");
  CREATE INDEX "candidate_registrations_updated_at_idx" ON "candidate_registrations" USING btree ("updated_at");
  CREATE INDEX "candidate_registrations_created_at_idx" ON "candidate_registrations" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_candidate_registrations_fk" FOREIGN KEY ("candidate_registrations_id") REFERENCES "public"."candidate_registrations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_candidate_registrations_id_idx" ON "payload_locked_documents_rels" USING btree ("candidate_registrations_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "candidate_registrations_documents" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "candidate_registrations_access_log" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "candidate_registrations" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "candidate_registrations_documents" CASCADE;
  DROP TABLE "candidate_registrations_access_log" CASCADE;
  DROP TABLE "candidate_registrations" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_candidate_registrations_fk";
  
  DROP INDEX "payload_locked_documents_rels_candidate_registrations_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "candidate_registrations_id";
  DROP TYPE "public"."enum_candidate_registrations_review_status";
  DROP TYPE "public"."enum_candidate_registrations_payment_status";`)
}
