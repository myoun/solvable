CREATE TABLE `problem_statements` (
	`user_id` text NOT NULL,
	`judge` text NOT NULL,
	`problem_key` text NOT NULL,
	`content` text NOT NULL,
	`captured_at` integer DEFAULT (unixepoch('subsec') * 1000) NOT NULL,
	PRIMARY KEY(`user_id`, `judge`, `problem_key`),
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
