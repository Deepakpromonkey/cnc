-- Client request 2026-12-23: several managers per employee, deleted users, invoice attachments.
ALTER TYPE "FilePurpose" ADD VALUE 'invoice';

ALTER TABLE "user" ADD COLUMN "deleted_at" TIMESTAMPTZ;

ALTER TABLE "invoice" ADD COLUMN "attachment_file_id" UUID;
ALTER TABLE "invoice" ADD CONSTRAINT "invoice_attachment_file_id_fkey" FOREIGN KEY ("attachment_file_id") REFERENCES "file"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "user_manager" (
    "user_id" UUID NOT NULL,
    "manager_id" UUID NOT NULL,
    CONSTRAINT "user_manager_pkey" PRIMARY KEY ("user_id","manager_id")
);
CREATE INDEX "user_manager_manager_id_idx" ON "user_manager"("manager_id");
ALTER TABLE "user_manager" ADD CONSTRAINT "user_manager_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "user_manager" ADD CONSTRAINT "user_manager_manager_id_fkey" FOREIGN KEY ("manager_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Same rule as teamScope in lib/queries.ts: a CS also sees employees who have them as an extra manager.
CREATE OR REPLACE VIEW sarthi_team_scope AS
SELECT v.id AS viewer_id, u.id AS member_id
FROM sarthi_viewer v CROSS JOIN "user" u
WHERE v.role = 'admin'
UNION ALL
SELECT v.id, u.id
FROM sarthi_viewer v JOIN "user" u ON u.group_id = v.group_id
WHERE v.role = 'group_admin' AND u.role <> 'client'
UNION ALL
SELECT v.id, v.id
FROM sarthi_viewer v
WHERE v.role IN ('cs', 'employee') OR (v.role = 'group_admin' AND v.group_id IS NULL)
UNION ALL
SELECT v.id, u.id
FROM sarthi_viewer v JOIN "user" u ON u.reports_to_id = v.id
WHERE v.role = 'cs' AND u.role = 'employee'
UNION ALL
SELECT v.id, u.id
FROM sarthi_viewer v JOIN user_manager m ON m.manager_id = v.id JOIN "user" u ON u.id = m.user_id
WHERE v.role = 'cs' AND u.role = 'employee' AND u.reports_to_id IS DISTINCT FROM v.id;
