import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_locations_blocks_prose_tone" AS ENUM('white', 'offwhite');
  CREATE TYPE "public"."enum_locations_blocks_points_items_icon" AS ENUM('website', 'menu', 'phone', 'calendar', 'legal', 'languages', 'table', 'person', 'document', 'megaphone', 'controls', 'clock');
  CREATE TYPE "public"."enum_locations_blocks_points_style" AS ENUM('icons', 'steps');
  CREATE TYPE "public"."enum_locations_blocks_points_tone" AS ENUM('white', 'offwhite');
  CREATE TYPE "public"."enum_locations_blocks_pricing_offers_display" AS ENUM('card', 'row');
  CREATE TYPE "public"."enum_locations_blocks_pricing_offers_unit" AS ENUM('once', 'month', 'hour');
  CREATE TYPE "public"."enum_locations_blocks_offer_style" AS ENUM('box', 'columns', 'plain');
  CREATE TYPE "public"."enum_locations_blocks_offer_unit" AS ENUM('once', 'month', 'hour');
  CREATE TYPE "public"."enum_locations_service_type" AS ENUM('webdesign', 'seo', 'sea', 'werbung');
  CREATE TYPE "public"."enum_locations_area_type" AS ENUM('city', 'place');
  CREATE TYPE "public"."enum__locations_v_blocks_prose_tone" AS ENUM('white', 'offwhite');
  CREATE TYPE "public"."enum__locations_v_blocks_points_items_icon" AS ENUM('website', 'menu', 'phone', 'calendar', 'legal', 'languages', 'table', 'person', 'document', 'megaphone', 'controls', 'clock');
  CREATE TYPE "public"."enum__locations_v_blocks_points_style" AS ENUM('icons', 'steps');
  CREATE TYPE "public"."enum__locations_v_blocks_points_tone" AS ENUM('white', 'offwhite');
  CREATE TYPE "public"."enum__locations_v_blocks_pricing_offers_display" AS ENUM('card', 'row');
  CREATE TYPE "public"."enum__locations_v_blocks_pricing_offers_unit" AS ENUM('once', 'month', 'hour');
  CREATE TYPE "public"."enum__locations_v_blocks_offer_style" AS ENUM('box', 'columns', 'plain');
  CREATE TYPE "public"."enum__locations_v_blocks_offer_unit" AS ENUM('once', 'month', 'hour');
  CREATE TYPE "public"."enum__locations_v_version_service_type" AS ENUM('webdesign', 'seo', 'sea', 'werbung');
  CREATE TYPE "public"."enum__locations_v_version_area_type" AS ENUM('city', 'place');
  CREATE TABLE "locations_blocks_prose" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"badge" boolean DEFAULT false,
  	"tone" "enum_locations_blocks_prose_tone" DEFAULT 'white',
  	"de_only" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "locations_blocks_prose_locales" (
  	"kicker" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "locations_blocks_points_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_locations_blocks_points_items_icon"
  );
  
  CREATE TABLE "locations_blocks_points_items_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "locations_blocks_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"style" "enum_locations_blocks_points_style" DEFAULT 'icons',
  	"link_href" varchar,
  	"tone" "enum_locations_blocks_points_tone" DEFAULT 'white',
  	"de_only" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "locations_blocks_points_locales" (
  	"kicker" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"outro" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "locations_blocks_pricing_offers_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "locations_blocks_pricing_offers_items_locales" (
  	"item" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "locations_blocks_pricing_offers" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"display" "enum_locations_blocks_pricing_offers_display" DEFAULT 'card',
  	"price" numeric,
  	"price_is_from" boolean DEFAULT false,
  	"unit" "enum_locations_blocks_pricing_offers_unit" DEFAULT 'once',
  	"schema_skip" boolean DEFAULT false
  );
  
  CREATE TABLE "locations_blocks_pricing_offers_locales" (
  	"name" varchar,
  	"note" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "locations_blocks_pricing" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"primary_href" varchar,
  	"secondary_href" varchar,
  	"de_only" boolean DEFAULT false,
  	"block_name" varchar
  );
  
  CREATE TABLE "locations_blocks_pricing_locales" (
  	"kicker" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"footnote" varchar,
  	"primary_label" varchar,
  	"secondary_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "locations_blocks_offer_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "locations_blocks_offer_items_locales" (
  	"item" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "locations_blocks_offer" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"style" "enum_locations_blocks_offer_style" DEFAULT 'box',
  	"price" numeric,
  	"price_is_from" boolean DEFAULT false,
  	"unit" "enum_locations_blocks_offer_unit" DEFAULT 'once',
  	"link_href" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "locations_blocks_offer_locales" (
  	"kicker" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "locations_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "locations_blocks_faq_items_locales" (
  	"question" varchar,
  	"answer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "locations_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "locations_blocks_faq_locales" (
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "locations_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"button_href" varchar,
  	"portrait_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "locations_blocks_cta_locales" (
  	"heading" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_locations_v_blocks_prose" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"badge" boolean DEFAULT false,
  	"tone" "enum__locations_v_blocks_prose_tone" DEFAULT 'white',
  	"de_only" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_locations_v_blocks_prose_locales" (
  	"kicker" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_locations_v_blocks_points_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum__locations_v_blocks_points_items_icon",
  	"_uuid" varchar
  );
  
  CREATE TABLE "_locations_v_blocks_points_items_locales" (
  	"title" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_locations_v_blocks_points" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"style" "enum__locations_v_blocks_points_style" DEFAULT 'icons',
  	"link_href" varchar,
  	"tone" "enum__locations_v_blocks_points_tone" DEFAULT 'white',
  	"de_only" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_locations_v_blocks_points_locales" (
  	"kicker" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"outro" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_locations_v_blocks_pricing_offers_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_locations_v_blocks_pricing_offers_items_locales" (
  	"item" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_locations_v_blocks_pricing_offers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"display" "enum__locations_v_blocks_pricing_offers_display" DEFAULT 'card',
  	"price" numeric,
  	"price_is_from" boolean DEFAULT false,
  	"unit" "enum__locations_v_blocks_pricing_offers_unit" DEFAULT 'once',
  	"schema_skip" boolean DEFAULT false,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_locations_v_blocks_pricing_offers_locales" (
  	"name" varchar,
  	"note" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_locations_v_blocks_pricing" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"primary_href" varchar,
  	"secondary_href" varchar,
  	"de_only" boolean DEFAULT false,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_locations_v_blocks_pricing_locales" (
  	"kicker" varchar,
  	"heading" varchar,
  	"intro" varchar,
  	"footnote" varchar,
  	"primary_label" varchar,
  	"secondary_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_locations_v_blocks_offer_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_locations_v_blocks_offer_items_locales" (
  	"item" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_locations_v_blocks_offer" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"style" "enum__locations_v_blocks_offer_style" DEFAULT 'box',
  	"price" numeric,
  	"price_is_from" boolean DEFAULT false,
  	"unit" "enum__locations_v_blocks_offer_unit" DEFAULT 'once',
  	"link_href" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_locations_v_blocks_offer_locales" (
  	"kicker" varchar,
  	"heading" varchar,
  	"text" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_locations_v_blocks_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_locations_v_blocks_faq_items_locales" (
  	"question" varchar,
  	"answer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_locations_v_blocks_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_locations_v_blocks_faq_locales" (
  	"heading" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_locations_v_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"button_href" varchar,
  	"portrait_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_locations_v_blocks_cta_locales" (
  	"heading" varchar,
  	"text" varchar,
  	"button_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "pages_blocks_cta" ADD COLUMN "portrait_id" integer;
  ALTER TABLE "pages_blocks_prose" ADD COLUMN "badge" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_points_locales" ADD COLUMN "outro" varchar;
  ALTER TABLE "pages_blocks_pricing_offers" ADD COLUMN "schema_skip" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_cta" ADD COLUMN "portrait_id" integer;
  ALTER TABLE "_pages_v_blocks_prose" ADD COLUMN "badge" boolean DEFAULT false;
  ALTER TABLE "_pages_v_blocks_points_locales" ADD COLUMN "outro" varchar;
  ALTER TABLE "_pages_v_blocks_pricing_offers" ADD COLUMN "schema_skip" boolean DEFAULT false;
  ALTER TABLE "locations" ADD COLUMN "service_type" "enum_locations_service_type" DEFAULT 'webdesign';
  ALTER TABLE "locations" ADD COLUMN "parent_id" integer;
  ALTER TABLE "locations" ADD COLUMN "german_only" boolean DEFAULT true;
  ALTER TABLE "locations" ADD COLUMN "area_type" "enum_locations_area_type" DEFAULT 'city';
  ALTER TABLE "locations_rels" ADD COLUMN "locations_id" integer;
  ALTER TABLE "_locations_v" ADD COLUMN "version_service_type" "enum__locations_v_version_service_type" DEFAULT 'webdesign';
  ALTER TABLE "_locations_v" ADD COLUMN "version_parent_id" integer;
  ALTER TABLE "_locations_v" ADD COLUMN "version_german_only" boolean DEFAULT true;
  ALTER TABLE "_locations_v" ADD COLUMN "version_area_type" "enum__locations_v_version_area_type" DEFAULT 'city';
  ALTER TABLE "_locations_v_rels" ADD COLUMN "locations_id" integer;
  ALTER TABLE "locations_blocks_prose" ADD CONSTRAINT "locations_blocks_prose_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_prose_locales" ADD CONSTRAINT "locations_blocks_prose_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_prose"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_points_items" ADD CONSTRAINT "locations_blocks_points_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_points"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_points_items_locales" ADD CONSTRAINT "locations_blocks_points_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_points_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_points" ADD CONSTRAINT "locations_blocks_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_points_locales" ADD CONSTRAINT "locations_blocks_points_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_points"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_pricing_offers_items" ADD CONSTRAINT "locations_blocks_pricing_offers_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_pricing_offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_pricing_offers_items_locales" ADD CONSTRAINT "locations_blocks_pricing_offers_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_pricing_offers_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_pricing_offers" ADD CONSTRAINT "locations_blocks_pricing_offers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_pricing_offers_locales" ADD CONSTRAINT "locations_blocks_pricing_offers_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_pricing_offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_pricing" ADD CONSTRAINT "locations_blocks_pricing_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_pricing_locales" ADD CONSTRAINT "locations_blocks_pricing_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_offer_items" ADD CONSTRAINT "locations_blocks_offer_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_offer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_offer_items_locales" ADD CONSTRAINT "locations_blocks_offer_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_offer_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_offer" ADD CONSTRAINT "locations_blocks_offer_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_offer_locales" ADD CONSTRAINT "locations_blocks_offer_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_offer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_faq_items" ADD CONSTRAINT "locations_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_faq_items_locales" ADD CONSTRAINT "locations_blocks_faq_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_faq_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_faq" ADD CONSTRAINT "locations_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_faq_locales" ADD CONSTRAINT "locations_blocks_faq_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_cta" ADD CONSTRAINT "locations_blocks_cta_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "locations_blocks_cta" ADD CONSTRAINT "locations_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_blocks_cta_locales" ADD CONSTRAINT "locations_blocks_cta_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_blocks_cta"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_prose" ADD CONSTRAINT "_locations_v_blocks_prose_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_prose_locales" ADD CONSTRAINT "_locations_v_blocks_prose_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_prose"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_points_items" ADD CONSTRAINT "_locations_v_blocks_points_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_points"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_points_items_locales" ADD CONSTRAINT "_locations_v_blocks_points_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_points_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_points" ADD CONSTRAINT "_locations_v_blocks_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_points_locales" ADD CONSTRAINT "_locations_v_blocks_points_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_points"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_pricing_offers_items" ADD CONSTRAINT "_locations_v_blocks_pricing_offers_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_pricing_offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_pricing_offers_items_locales" ADD CONSTRAINT "_locations_v_blocks_pricing_offers_items_locales_parent_i_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_pricing_offers_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_pricing_offers" ADD CONSTRAINT "_locations_v_blocks_pricing_offers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_pricing_offers_locales" ADD CONSTRAINT "_locations_v_blocks_pricing_offers_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_pricing_offers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_pricing" ADD CONSTRAINT "_locations_v_blocks_pricing_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_pricing_locales" ADD CONSTRAINT "_locations_v_blocks_pricing_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_pricing"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_offer_items" ADD CONSTRAINT "_locations_v_blocks_offer_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_offer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_offer_items_locales" ADD CONSTRAINT "_locations_v_blocks_offer_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_offer_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_offer" ADD CONSTRAINT "_locations_v_blocks_offer_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_offer_locales" ADD CONSTRAINT "_locations_v_blocks_offer_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_offer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_faq_items" ADD CONSTRAINT "_locations_v_blocks_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_faq_items_locales" ADD CONSTRAINT "_locations_v_blocks_faq_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_faq_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_faq" ADD CONSTRAINT "_locations_v_blocks_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_faq_locales" ADD CONSTRAINT "_locations_v_blocks_faq_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_cta" ADD CONSTRAINT "_locations_v_blocks_cta_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_cta" ADD CONSTRAINT "_locations_v_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v_blocks_cta_locales" ADD CONSTRAINT "_locations_v_blocks_cta_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_locations_v_blocks_cta"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "locations_blocks_prose_order_idx" ON "locations_blocks_prose" USING btree ("_order");
  CREATE INDEX "locations_blocks_prose_parent_id_idx" ON "locations_blocks_prose" USING btree ("_parent_id");
  CREATE INDEX "locations_blocks_prose_path_idx" ON "locations_blocks_prose" USING btree ("_path");
  CREATE UNIQUE INDEX "locations_blocks_prose_locales_locale_parent_id_unique" ON "locations_blocks_prose_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "locations_blocks_points_items_order_idx" ON "locations_blocks_points_items" USING btree ("_order");
  CREATE INDEX "locations_blocks_points_items_parent_id_idx" ON "locations_blocks_points_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "locations_blocks_points_items_locales_locale_parent_id_uniqu" ON "locations_blocks_points_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "locations_blocks_points_order_idx" ON "locations_blocks_points" USING btree ("_order");
  CREATE INDEX "locations_blocks_points_parent_id_idx" ON "locations_blocks_points" USING btree ("_parent_id");
  CREATE INDEX "locations_blocks_points_path_idx" ON "locations_blocks_points" USING btree ("_path");
  CREATE UNIQUE INDEX "locations_blocks_points_locales_locale_parent_id_unique" ON "locations_blocks_points_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "locations_blocks_pricing_offers_items_order_idx" ON "locations_blocks_pricing_offers_items" USING btree ("_order");
  CREATE INDEX "locations_blocks_pricing_offers_items_parent_id_idx" ON "locations_blocks_pricing_offers_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "locations_blocks_pricing_offers_items_locales_locale_parent_" ON "locations_blocks_pricing_offers_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "locations_blocks_pricing_offers_order_idx" ON "locations_blocks_pricing_offers" USING btree ("_order");
  CREATE INDEX "locations_blocks_pricing_offers_parent_id_idx" ON "locations_blocks_pricing_offers" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "locations_blocks_pricing_offers_locales_locale_parent_id_uni" ON "locations_blocks_pricing_offers_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "locations_blocks_pricing_order_idx" ON "locations_blocks_pricing" USING btree ("_order");
  CREATE INDEX "locations_blocks_pricing_parent_id_idx" ON "locations_blocks_pricing" USING btree ("_parent_id");
  CREATE INDEX "locations_blocks_pricing_path_idx" ON "locations_blocks_pricing" USING btree ("_path");
  CREATE UNIQUE INDEX "locations_blocks_pricing_locales_locale_parent_id_unique" ON "locations_blocks_pricing_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "locations_blocks_offer_items_order_idx" ON "locations_blocks_offer_items" USING btree ("_order");
  CREATE INDEX "locations_blocks_offer_items_parent_id_idx" ON "locations_blocks_offer_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "locations_blocks_offer_items_locales_locale_parent_id_unique" ON "locations_blocks_offer_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "locations_blocks_offer_order_idx" ON "locations_blocks_offer" USING btree ("_order");
  CREATE INDEX "locations_blocks_offer_parent_id_idx" ON "locations_blocks_offer" USING btree ("_parent_id");
  CREATE INDEX "locations_blocks_offer_path_idx" ON "locations_blocks_offer" USING btree ("_path");
  CREATE UNIQUE INDEX "locations_blocks_offer_locales_locale_parent_id_unique" ON "locations_blocks_offer_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "locations_blocks_faq_items_order_idx" ON "locations_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "locations_blocks_faq_items_parent_id_idx" ON "locations_blocks_faq_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "locations_blocks_faq_items_locales_locale_parent_id_unique" ON "locations_blocks_faq_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "locations_blocks_faq_order_idx" ON "locations_blocks_faq" USING btree ("_order");
  CREATE INDEX "locations_blocks_faq_parent_id_idx" ON "locations_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "locations_blocks_faq_path_idx" ON "locations_blocks_faq" USING btree ("_path");
  CREATE UNIQUE INDEX "locations_blocks_faq_locales_locale_parent_id_unique" ON "locations_blocks_faq_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "locations_blocks_cta_order_idx" ON "locations_blocks_cta" USING btree ("_order");
  CREATE INDEX "locations_blocks_cta_parent_id_idx" ON "locations_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "locations_blocks_cta_path_idx" ON "locations_blocks_cta" USING btree ("_path");
  CREATE INDEX "locations_blocks_cta_portrait_idx" ON "locations_blocks_cta" USING btree ("portrait_id");
  CREATE UNIQUE INDEX "locations_blocks_cta_locales_locale_parent_id_unique" ON "locations_blocks_cta_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_locations_v_blocks_prose_order_idx" ON "_locations_v_blocks_prose" USING btree ("_order");
  CREATE INDEX "_locations_v_blocks_prose_parent_id_idx" ON "_locations_v_blocks_prose" USING btree ("_parent_id");
  CREATE INDEX "_locations_v_blocks_prose_path_idx" ON "_locations_v_blocks_prose" USING btree ("_path");
  CREATE UNIQUE INDEX "_locations_v_blocks_prose_locales_locale_parent_id_unique" ON "_locations_v_blocks_prose_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_locations_v_blocks_points_items_order_idx" ON "_locations_v_blocks_points_items" USING btree ("_order");
  CREATE INDEX "_locations_v_blocks_points_items_parent_id_idx" ON "_locations_v_blocks_points_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_locations_v_blocks_points_items_locales_locale_parent_id_un" ON "_locations_v_blocks_points_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_locations_v_blocks_points_order_idx" ON "_locations_v_blocks_points" USING btree ("_order");
  CREATE INDEX "_locations_v_blocks_points_parent_id_idx" ON "_locations_v_blocks_points" USING btree ("_parent_id");
  CREATE INDEX "_locations_v_blocks_points_path_idx" ON "_locations_v_blocks_points" USING btree ("_path");
  CREATE UNIQUE INDEX "_locations_v_blocks_points_locales_locale_parent_id_unique" ON "_locations_v_blocks_points_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_locations_v_blocks_pricing_offers_items_order_idx" ON "_locations_v_blocks_pricing_offers_items" USING btree ("_order");
  CREATE INDEX "_locations_v_blocks_pricing_offers_items_parent_id_idx" ON "_locations_v_blocks_pricing_offers_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_locations_v_blocks_pricing_offers_items_locales_locale_pare" ON "_locations_v_blocks_pricing_offers_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_locations_v_blocks_pricing_offers_order_idx" ON "_locations_v_blocks_pricing_offers" USING btree ("_order");
  CREATE INDEX "_locations_v_blocks_pricing_offers_parent_id_idx" ON "_locations_v_blocks_pricing_offers" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_locations_v_blocks_pricing_offers_locales_locale_parent_id_" ON "_locations_v_blocks_pricing_offers_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_locations_v_blocks_pricing_order_idx" ON "_locations_v_blocks_pricing" USING btree ("_order");
  CREATE INDEX "_locations_v_blocks_pricing_parent_id_idx" ON "_locations_v_blocks_pricing" USING btree ("_parent_id");
  CREATE INDEX "_locations_v_blocks_pricing_path_idx" ON "_locations_v_blocks_pricing" USING btree ("_path");
  CREATE UNIQUE INDEX "_locations_v_blocks_pricing_locales_locale_parent_id_unique" ON "_locations_v_blocks_pricing_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_locations_v_blocks_offer_items_order_idx" ON "_locations_v_blocks_offer_items" USING btree ("_order");
  CREATE INDEX "_locations_v_blocks_offer_items_parent_id_idx" ON "_locations_v_blocks_offer_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_locations_v_blocks_offer_items_locales_locale_parent_id_uni" ON "_locations_v_blocks_offer_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_locations_v_blocks_offer_order_idx" ON "_locations_v_blocks_offer" USING btree ("_order");
  CREATE INDEX "_locations_v_blocks_offer_parent_id_idx" ON "_locations_v_blocks_offer" USING btree ("_parent_id");
  CREATE INDEX "_locations_v_blocks_offer_path_idx" ON "_locations_v_blocks_offer" USING btree ("_path");
  CREATE UNIQUE INDEX "_locations_v_blocks_offer_locales_locale_parent_id_unique" ON "_locations_v_blocks_offer_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_locations_v_blocks_faq_items_order_idx" ON "_locations_v_blocks_faq_items" USING btree ("_order");
  CREATE INDEX "_locations_v_blocks_faq_items_parent_id_idx" ON "_locations_v_blocks_faq_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_locations_v_blocks_faq_items_locales_locale_parent_id_uniqu" ON "_locations_v_blocks_faq_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_locations_v_blocks_faq_order_idx" ON "_locations_v_blocks_faq" USING btree ("_order");
  CREATE INDEX "_locations_v_blocks_faq_parent_id_idx" ON "_locations_v_blocks_faq" USING btree ("_parent_id");
  CREATE INDEX "_locations_v_blocks_faq_path_idx" ON "_locations_v_blocks_faq" USING btree ("_path");
  CREATE UNIQUE INDEX "_locations_v_blocks_faq_locales_locale_parent_id_unique" ON "_locations_v_blocks_faq_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_locations_v_blocks_cta_order_idx" ON "_locations_v_blocks_cta" USING btree ("_order");
  CREATE INDEX "_locations_v_blocks_cta_parent_id_idx" ON "_locations_v_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "_locations_v_blocks_cta_path_idx" ON "_locations_v_blocks_cta" USING btree ("_path");
  CREATE INDEX "_locations_v_blocks_cta_portrait_idx" ON "_locations_v_blocks_cta" USING btree ("portrait_id");
  CREATE UNIQUE INDEX "_locations_v_blocks_cta_locales_locale_parent_id_unique" ON "_locations_v_blocks_cta_locales" USING btree ("_locale","_parent_id");
  ALTER TABLE "pages_blocks_cta" ADD CONSTRAINT "pages_blocks_cta_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cta" ADD CONSTRAINT "_pages_v_blocks_cta_portrait_id_media_id_fk" FOREIGN KEY ("portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "locations" ADD CONSTRAINT "locations_parent_id_locations_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "locations_rels" ADD CONSTRAINT "locations_rels_locations_fk" FOREIGN KEY ("locations_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_locations_v" ADD CONSTRAINT "_locations_v_version_parent_id_locations_id_fk" FOREIGN KEY ("version_parent_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_locations_v_rels" ADD CONSTRAINT "_locations_v_rels_locations_fk" FOREIGN KEY ("locations_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_cta_portrait_idx" ON "pages_blocks_cta" USING btree ("portrait_id");
  CREATE INDEX "_pages_v_blocks_cta_portrait_idx" ON "_pages_v_blocks_cta" USING btree ("portrait_id");
  CREATE INDEX "locations_parent_idx" ON "locations" USING btree ("parent_id");
  CREATE INDEX "locations_rels_locations_id_idx" ON "locations_rels" USING btree ("locations_id");
  CREATE INDEX "_locations_v_version_version_parent_idx" ON "_locations_v" USING btree ("version_parent_id");
  CREATE INDEX "_locations_v_rels_locations_id_idx" ON "_locations_v_rels" USING btree ("locations_id");`)

  // Existing landing pages keep their behaviour: no "German only" (Flensburg serves
  // the German text under /da and /en with its canonical on /de, as since the
  // start). The column default `true` is for pages created from now on.
  // service_type needs nothing: its default 'webdesign' is what they are.
  await db.execute(sql`
  UPDATE "locations" SET "german_only" = false;
  UPDATE "_locations_v" SET "version_german_only" = false;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "locations_blocks_prose" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_prose_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_points_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_points_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_points" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_points_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_pricing_offers_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_pricing_offers_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_pricing_offers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_pricing_offers_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_pricing" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_pricing_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_offer_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_offer_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_offer" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_offer_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_faq_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_faq_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_faq_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_cta" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "locations_blocks_cta_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_prose" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_prose_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_points_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_points_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_points" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_points_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_pricing_offers_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_pricing_offers_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_pricing_offers" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_pricing_offers_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_pricing" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_pricing_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_offer_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_offer_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_offer" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_offer_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_faq_items" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_faq_items_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_faq" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_faq_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_cta" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_locations_v_blocks_cta_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "locations_blocks_prose" CASCADE;
  DROP TABLE "locations_blocks_prose_locales" CASCADE;
  DROP TABLE "locations_blocks_points_items" CASCADE;
  DROP TABLE "locations_blocks_points_items_locales" CASCADE;
  DROP TABLE "locations_blocks_points" CASCADE;
  DROP TABLE "locations_blocks_points_locales" CASCADE;
  DROP TABLE "locations_blocks_pricing_offers_items" CASCADE;
  DROP TABLE "locations_blocks_pricing_offers_items_locales" CASCADE;
  DROP TABLE "locations_blocks_pricing_offers" CASCADE;
  DROP TABLE "locations_blocks_pricing_offers_locales" CASCADE;
  DROP TABLE "locations_blocks_pricing" CASCADE;
  DROP TABLE "locations_blocks_pricing_locales" CASCADE;
  DROP TABLE "locations_blocks_offer_items" CASCADE;
  DROP TABLE "locations_blocks_offer_items_locales" CASCADE;
  DROP TABLE "locations_blocks_offer" CASCADE;
  DROP TABLE "locations_blocks_offer_locales" CASCADE;
  DROP TABLE "locations_blocks_faq_items" CASCADE;
  DROP TABLE "locations_blocks_faq_items_locales" CASCADE;
  DROP TABLE "locations_blocks_faq" CASCADE;
  DROP TABLE "locations_blocks_faq_locales" CASCADE;
  DROP TABLE "locations_blocks_cta" CASCADE;
  DROP TABLE "locations_blocks_cta_locales" CASCADE;
  DROP TABLE "_locations_v_blocks_prose" CASCADE;
  DROP TABLE "_locations_v_blocks_prose_locales" CASCADE;
  DROP TABLE "_locations_v_blocks_points_items" CASCADE;
  DROP TABLE "_locations_v_blocks_points_items_locales" CASCADE;
  DROP TABLE "_locations_v_blocks_points" CASCADE;
  DROP TABLE "_locations_v_blocks_points_locales" CASCADE;
  DROP TABLE "_locations_v_blocks_pricing_offers_items" CASCADE;
  DROP TABLE "_locations_v_blocks_pricing_offers_items_locales" CASCADE;
  DROP TABLE "_locations_v_blocks_pricing_offers" CASCADE;
  DROP TABLE "_locations_v_blocks_pricing_offers_locales" CASCADE;
  DROP TABLE "_locations_v_blocks_pricing" CASCADE;
  DROP TABLE "_locations_v_blocks_pricing_locales" CASCADE;
  DROP TABLE "_locations_v_blocks_offer_items" CASCADE;
  DROP TABLE "_locations_v_blocks_offer_items_locales" CASCADE;
  DROP TABLE "_locations_v_blocks_offer" CASCADE;
  DROP TABLE "_locations_v_blocks_offer_locales" CASCADE;
  DROP TABLE "_locations_v_blocks_faq_items" CASCADE;
  DROP TABLE "_locations_v_blocks_faq_items_locales" CASCADE;
  DROP TABLE "_locations_v_blocks_faq" CASCADE;
  DROP TABLE "_locations_v_blocks_faq_locales" CASCADE;
  DROP TABLE "_locations_v_blocks_cta" CASCADE;
  DROP TABLE "_locations_v_blocks_cta_locales" CASCADE;
  ALTER TABLE "pages_blocks_cta" DROP CONSTRAINT "pages_blocks_cta_portrait_id_media_id_fk";
  
  ALTER TABLE "_pages_v_blocks_cta" DROP CONSTRAINT "_pages_v_blocks_cta_portrait_id_media_id_fk";
  
  ALTER TABLE "locations" DROP CONSTRAINT "locations_parent_id_locations_id_fk";
  
  ALTER TABLE "locations_rels" DROP CONSTRAINT "locations_rels_locations_fk";
  
  ALTER TABLE "_locations_v" DROP CONSTRAINT "_locations_v_version_parent_id_locations_id_fk";
  
  ALTER TABLE "_locations_v_rels" DROP CONSTRAINT "_locations_v_rels_locations_fk";
  
  DROP INDEX "pages_blocks_cta_portrait_idx";
  DROP INDEX "_pages_v_blocks_cta_portrait_idx";
  DROP INDEX "locations_parent_idx";
  DROP INDEX "locations_rels_locations_id_idx";
  DROP INDEX "_locations_v_version_version_parent_idx";
  DROP INDEX "_locations_v_rels_locations_id_idx";
  ALTER TABLE "pages_blocks_cta" DROP COLUMN "portrait_id";
  ALTER TABLE "pages_blocks_prose" DROP COLUMN "badge";
  ALTER TABLE "pages_blocks_points_locales" DROP COLUMN "outro";
  ALTER TABLE "pages_blocks_pricing_offers" DROP COLUMN "schema_skip";
  ALTER TABLE "_pages_v_blocks_cta" DROP COLUMN "portrait_id";
  ALTER TABLE "_pages_v_blocks_prose" DROP COLUMN "badge";
  ALTER TABLE "_pages_v_blocks_points_locales" DROP COLUMN "outro";
  ALTER TABLE "_pages_v_blocks_pricing_offers" DROP COLUMN "schema_skip";
  ALTER TABLE "locations" DROP COLUMN "service_type";
  ALTER TABLE "locations" DROP COLUMN "parent_id";
  ALTER TABLE "locations" DROP COLUMN "german_only";
  ALTER TABLE "locations" DROP COLUMN "area_type";
  ALTER TABLE "locations_rels" DROP COLUMN "locations_id";
  ALTER TABLE "_locations_v" DROP COLUMN "version_service_type";
  ALTER TABLE "_locations_v" DROP COLUMN "version_parent_id";
  ALTER TABLE "_locations_v" DROP COLUMN "version_german_only";
  ALTER TABLE "_locations_v" DROP COLUMN "version_area_type";
  ALTER TABLE "_locations_v_rels" DROP COLUMN "locations_id";
  DROP TYPE "public"."enum_locations_blocks_prose_tone";
  DROP TYPE "public"."enum_locations_blocks_points_items_icon";
  DROP TYPE "public"."enum_locations_blocks_points_style";
  DROP TYPE "public"."enum_locations_blocks_points_tone";
  DROP TYPE "public"."enum_locations_blocks_pricing_offers_display";
  DROP TYPE "public"."enum_locations_blocks_pricing_offers_unit";
  DROP TYPE "public"."enum_locations_blocks_offer_style";
  DROP TYPE "public"."enum_locations_blocks_offer_unit";
  DROP TYPE "public"."enum_locations_service_type";
  DROP TYPE "public"."enum_locations_area_type";
  DROP TYPE "public"."enum__locations_v_blocks_prose_tone";
  DROP TYPE "public"."enum__locations_v_blocks_points_items_icon";
  DROP TYPE "public"."enum__locations_v_blocks_points_style";
  DROP TYPE "public"."enum__locations_v_blocks_points_tone";
  DROP TYPE "public"."enum__locations_v_blocks_pricing_offers_display";
  DROP TYPE "public"."enum__locations_v_blocks_pricing_offers_unit";
  DROP TYPE "public"."enum__locations_v_blocks_offer_style";
  DROP TYPE "public"."enum__locations_v_blocks_offer_unit";
  DROP TYPE "public"."enum__locations_v_version_service_type";
  DROP TYPE "public"."enum__locations_v_version_area_type";`)
}
