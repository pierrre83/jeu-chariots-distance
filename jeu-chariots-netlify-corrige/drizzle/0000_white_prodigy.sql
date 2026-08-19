CREATE TABLE `answers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`player_id` integer NOT NULL,
	`question_id` integer NOT NULL,
	`correct` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `answers_player_question_idx` ON `answers` (`player_id`,`question_id`);--> statement-breakpoint
CREATE TABLE `players` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`room_code` text NOT NULL,
	`name` text NOT NULL,
	`token` text NOT NULL,
	`score` integer DEFAULT 0 NOT NULL,
	`answered` integer DEFAULT 0 NOT NULL,
	`finished` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `players_token_idx` ON `players` (`token`);--> statement-breakpoint
CREATE TABLE `rooms` (
	`code` text PRIMARY KEY NOT NULL,
	`created_at` text NOT NULL
);
