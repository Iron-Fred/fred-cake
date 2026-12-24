import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
export const subscribers = sqliteTable('subscribers', {
  email: text('email').primaryKey(),
  token: text('token').notNull(),
  subscribedAt: text('subscribed_at').notNull(),
});
export const creationDetails = sqliteTable('creation_details', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  comment: text('comment').notNull(),
  category: text('category'),
  updatedAt: text('updated_at').notNull(),
});
export const uploadedCreations = sqliteTable('uploaded_creations', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  category: text('category').notNull(),
  comment: text('comment').notNull(),
  createdAt: text('created_at').notNull(),
});

export const customCategories = sqliteTable('custom_categories', {
  key: text('key').primaryKey(),
  name: text('name').notNull(),
  createdAt: text('created_at').notNull(),
});

export const newsletterSettings = sqliteTable('newsletter_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
});
export const newsletterPending = sqliteTable('newsletter_pending', {
  email: text('email').primaryKey(),
  token: text('token').notNull(),
  requestedAt: text('requested_at').notNull(),
});
export const newsletterAlerts = sqliteTable('newsletter_alerts', {
  id: text('id').primaryKey(),
  status: text('status').notNull(),
  campaignId: text('campaign_id'),
  createdAt: text('created_at').notNull(),
});
export const creationPhotoSets = sqliteTable('creation_photo_sets', {
  creationId: text('creation_id').primaryKey(),
  photoIds: text('photo_ids').notNull(),
});
