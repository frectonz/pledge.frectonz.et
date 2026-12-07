CREATE TABLE `allocations` (
	`donation_id` text NOT NULL,
	`charity_id` text NOT NULL,
	`amount_cents` integer NOT NULL,
	CONSTRAINT `allocations_pk` PRIMARY KEY(`donation_id`, `charity_id`),
	CONSTRAINT `fk_allocations_donation_id_donations_id_fk` FOREIGN KEY (`donation_id`) REFERENCES `donations`(`id`) ON DELETE CASCADE,
	CONSTRAINT `fk_allocations_charity_id_charities_id_fk` FOREIGN KEY (`charity_id`) REFERENCES `charities`(`id`),
	CONSTRAINT "allocations_amount" CHECK("amount_cents" > 0)
);
--> statement-breakpoint
CREATE TABLE `charities` (
	`id` text PRIMARY KEY,
	`name` text NOT NULL,
	`website` text,
	`type` text NOT NULL,
	`payment_details` text,
	`created_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `donations` (
	`id` text PRIMARY KEY,
	`donated_on` text NOT NULL,
	`currency` text NOT NULL,
	`etb_per_usd` real,
	`reference` text,
	`fee_cents` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	CONSTRAINT "donations_fee" CHECK("fee_cents" >= 0),
	CONSTRAINT "donations_rate" CHECK("currency" = 'USD' OR "etb_per_usd" > 0)
);
--> statement-breakpoint
CREATE TABLE `receipts` (
	`id` text PRIMARY KEY,
	`donation_id` text NOT NULL,
	`step` text NOT NULL,
	`object_key` text,
	`filename` text,
	`content_type` text,
	`link` text,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	CONSTRAINT `fk_receipts_donation_id_donations_id_fk` FOREIGN KEY (`donation_id`) REFERENCES `donations`(`id`) ON DELETE CASCADE,
	CONSTRAINT "receipts_content" CHECK("object_key" IS NOT NULL OR "link" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE `recommendations` (
	`id` text PRIMARY KEY,
	`charity_name` text NOT NULL,
	`website` text,
	`message` text,
	`created_at` text DEFAULT (datetime('now')) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `allocations_charity_id` ON `allocations` (`charity_id`);--> statement-breakpoint
CREATE INDEX `donations_donated_on` ON `donations` (`donated_on`);--> statement-breakpoint
CREATE INDEX `receipts_donation_id` ON `receipts` (`donation_id`);