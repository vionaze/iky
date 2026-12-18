import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`stats_platforms\` ADD \`views\` numeric;`)
  await db.run(sql`ALTER TABLE \`stats\` DROP COLUMN \`videos_created\`;`)
  await db.run(sql`ALTER TABLE \`stats\` DROP COLUMN \`completed_campaigns\`;`)
  await db.run(sql`ALTER TABLE \`stats\` DROP COLUMN \`nominations_text\`;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`stats\` ADD \`videos_created\` numeric;`)
  await db.run(sql`ALTER TABLE \`stats\` ADD \`completed_campaigns\` numeric;`)
  await db.run(sql`ALTER TABLE \`stats\` ADD \`nominations_text\` text;`)
  await db.run(sql`ALTER TABLE \`stats_platforms\` DROP COLUMN \`views\`;`)
}
