ALTER TABLE `transactions` ADD `commission_minor` integer DEFAULT 0 NOT NULL CHECK (`commission_minor` >= 0 AND (`commission_minor` = 0 OR (`kind` = 'expense' AND `account_currency` = 'VES')));
