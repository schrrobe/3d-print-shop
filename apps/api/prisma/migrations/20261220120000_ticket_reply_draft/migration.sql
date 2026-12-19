-- Staff (later the AI assistant) can prepare a reply as a draft; it is only
-- sent to the customer once someone approves it in the admin.
ALTER TABLE "Ticket" ADD COLUMN "replyDraft" TEXT;
