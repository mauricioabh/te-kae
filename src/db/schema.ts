import {
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import type { AggregatedFeedMeta } from "@/lib/hackathons/types";
import type { HackathonFeedItem } from "@/lib/hackathons/types";

export const ingestionRuns = pgTable("ingestion_run", {
  id: uuid("id").primaryKey().defaultRandom(),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp("finished_at", { withTimezone: true }),
  status: text("status").notNull(),
  itemCount: integer("item_count").notNull().default(0),
  sourcesMeta: jsonb("sources_meta")
    .$type<AggregatedFeedMeta["sources"]>()
    .notNull()
    .default({}),
  errorMessage: text("error_message"),
});

export const hackathons = pgTable("hackathon", {
  id: text("id").primaryKey(),
  ingestionRunId: uuid("ingestion_run_id")
    .notNull()
    .references(() => ingestionRuns.id, { onDelete: "cascade" }),
  source: text("source").notNull(),
  sourceId: text("source_id").notNull(),
  name: text("name").notNull(),
  payload: jsonb("payload").$type<HackathonFeedItem>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
