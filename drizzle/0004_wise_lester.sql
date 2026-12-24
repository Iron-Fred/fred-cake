CREATE TABLE `newsletter_alerts` (
	`id` text PRIMARY KEY NOT NULL,
	`status` text NOT NULL,
	`campaign_id` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `newsletter_pending` (
	`email` text PRIMARY KEY NOT NULL,
	`token` text NOT NULL,
	`requested_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `newsletter_settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
