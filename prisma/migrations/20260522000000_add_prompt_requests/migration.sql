-- CreateTable
CREATE TABLE "prompt_requests" (
    "id" uuid NOT NULL DEFAULT gen_random_uuid(),
    "user_id" uuid NOT NULL,
    "title" text NOT NULL,
    "description" text NOT NULL,
    "use_case" text,
    "status" text NOT NULL DEFAULT 'pending',
    "admin_notes" text,
    "created_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" timestamptz(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "prompt_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "prompt_requests_user_id_idx" ON "prompt_requests"("user_id");

-- CreateIndex
CREATE INDEX "prompt_requests_status_idx" ON "prompt_requests"("status");
