import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const financeSnapshots=sqliteTable("finance_snapshots",{
  ownerId:text("owner_id").primaryKey().notNull(),
  revision:integer("revision").notNull(),
  data:text("data").notNull(),
  updatedAt:text("updated_at").notNull()
});
