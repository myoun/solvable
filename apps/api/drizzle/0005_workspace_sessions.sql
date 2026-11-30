CREATE TABLE `workspace_sessions` (
	`user_id` text NOT NULL,
	`problem_id` integer NOT NULL,
	`code` text NOT NULL,
	`memo` text NOT NULL,
	`tests` text NOT NULL,
	`version` integer DEFAULT 1 NOT NULL,
	`updated_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	PRIMARY KEY(`user_id`, `problem_id`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
