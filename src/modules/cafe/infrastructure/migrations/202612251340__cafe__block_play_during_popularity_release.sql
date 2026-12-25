-- First of the migrations of this release, all in one transaction. Every
-- action of a player touches this table before the wallet and the furniture, so
-- this waits for the ones in progress while holding nothing they need (no
-- deadlock), and the refunds never race with a purchase.
lock table cafe.cafes in access exclusive mode;
