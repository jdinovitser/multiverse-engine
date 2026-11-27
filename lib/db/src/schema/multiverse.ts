import { boolean, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex } from 'drizzle-orm/pg-core';
import { createInsertSchema } from 'drizzle-zod';

export const multiverseProjects = pgTable('multiverse_projects', {
  id: text('id').primaryKey(),
  ownerId: text('owner_id').notNull(),
  title: text('title').notNull(),
  mode: text('mode').notNull(),
  status: text('status').notNull().default('in-progress'),
  favorite: boolean('favorite').notNull().default(false),
  revision: integer('revision').notNull().default(1),
  session: jsonb('session').$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
}, t => [index('multiverse_project_owner').on(t.ownerId, t.updatedAt)]);

export const multiverseVersions = pgTable('multiverse_versions', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => multiverseProjects.id),
  revision: integer('revision').notNull(),
  title: text('title').notNull(),
  action: text('action').notNull(),
  mutationId: text('mutation_id').notNull(),
  session: jsonb('session').$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [uniqueIndex('multiverse_version_revision').on(t.projectId,t.revision), uniqueIndex('multiverse_version_mutation').on(t.projectId,t.mutationId)]);

export const multiverseActivity = pgTable('multiverse_activity', {
  id: text('id').primaryKey(),
  ownerId: text('owner_id').notNull(),
  projectId: text('project_id').notNull().references(() => multiverseProjects.id),
  title: text('title').notNull(),
  activityType: text('activity_type').notNull(),
  versionId: text('version_id').references(() => multiverseVersions.id),
  hidden: boolean('hidden').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [index('multiverse_activity_owner').on(t.ownerId,t.createdAt)]);

export const multiverseImages = pgTable('multiverse_images', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => multiverseProjects.id),
  ownerId: text('owner_id').notNull(),
  possibilityId: text('possibility_id').notNull(),
  prompt: text('prompt').notNull(),
  style: text('style').notNull(),
  status: text('status').notNull().default('generating'),
  requestHash: text('request_hash').notNull(),
  objectPath: text('object_path'),
  error: text('error'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, t => [uniqueIndex('multiverse_image_request').on(t.ownerId,t.requestHash),index('multiverse_images_project').on(t.projectId)]);

export const insertMultiverseProjectSchema=createInsertSchema(multiverseProjects);
export type MultiverseProjectRow=typeof multiverseProjects.$inferSelect;
export type MultiverseImageRow=typeof multiverseImages.$inferSelect;
