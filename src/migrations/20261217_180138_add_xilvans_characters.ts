import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`home_characters_items\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`name\` text NOT NULL,
  	\`image_id\` integer,
  	\`href\` text,
  	FOREIGN KEY (\`image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`home\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`home_characters_items_order_idx\` ON \`home_characters_items\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`home_characters_items_parent_id_idx\` ON \`home_characters_items\` (\`_parent_id\`);`)
  await db.run(sql`CREATE INDEX \`home_characters_items_image_idx\` ON \`home_characters_items\` (\`image_id\`);`)
  await db.run(sql`ALTER TABLE \`home\` ADD \`about_me_image_id\` integer REFERENCES media(id) ON UPDATE no action ON DELETE set null;`)
  await db.run(sql`ALTER TABLE \`home\` ADD \`characters_link\` text;`)
  await db.run(sql`CREATE INDEX \`home_about_me_about_me_image_idx\` ON \`home\` (\`about_me_image_id\`);`)
  await db.run(sql`ALTER TABLE \`home_locales\` ADD \`characters_kicker\` text;`)
  await db.run(sql`ALTER TABLE \`home_locales\` ADD \`characters_title\` text;`)
  await db.run(sql`ALTER TABLE \`home_locales\` ADD \`characters_intro\` text;`)
  await db.run(sql`ALTER TABLE \`home_locales\` ADD \`characters_link_label\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`home_characters_items\`;`)
  await db.run(sql`PRAGMA foreign_keys=OFF;`)
  await db.run(sql`CREATE TABLE \`__new_home\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`hero_visual_id\` integer,
  	\`hero_cta_primary_href\` text,
  	\`hero_cta_secondary_href\` text,
  	\`showreel_enabled\` integer DEFAULT false,
  	\`showreel_media_id\` integer,
  	\`impact_show_updated_at\` integer DEFAULT true,
  	\`contact_email\` text,
  	\`seo_og_image_id\` integer,
  	\`updated_at\` text,
  	\`created_at\` text,
  	FOREIGN KEY (\`hero_visual_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`showreel_media_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`seo_og_image_id\`) REFERENCES \`media\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`INSERT INTO \`__new_home\`("id", "hero_visual_id", "hero_cta_primary_href", "hero_cta_secondary_href", "showreel_enabled", "showreel_media_id", "impact_show_updated_at", "contact_email", "seo_og_image_id", "updated_at", "created_at") SELECT "id", "hero_visual_id", "hero_cta_primary_href", "hero_cta_secondary_href", "showreel_enabled", "showreel_media_id", "impact_show_updated_at", "contact_email", "seo_og_image_id", "updated_at", "created_at" FROM \`home\`;`)
  await db.run(sql`DROP TABLE \`home\`;`)
  await db.run(sql`ALTER TABLE \`__new_home\` RENAME TO \`home\`;`)
  await db.run(sql`PRAGMA foreign_keys=ON;`)
  await db.run(sql`CREATE INDEX \`home_hero_hero_visual_idx\` ON \`home\` (\`hero_visual_id\`);`)
  await db.run(sql`CREATE INDEX \`home_showreel_showreel_media_idx\` ON \`home\` (\`showreel_media_id\`);`)
  await db.run(sql`CREATE INDEX \`home_seo_seo_og_image_idx\` ON \`home\` (\`seo_og_image_id\`);`)
  await db.run(sql`ALTER TABLE \`home_locales\` DROP COLUMN \`characters_kicker\`;`)
  await db.run(sql`ALTER TABLE \`home_locales\` DROP COLUMN \`characters_title\`;`)
  await db.run(sql`ALTER TABLE \`home_locales\` DROP COLUMN \`characters_intro\`;`)
  await db.run(sql`ALTER TABLE \`home_locales\` DROP COLUMN \`characters_link_label\`;`)
}
