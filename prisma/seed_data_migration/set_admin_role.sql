-- Set admin role for user darifrahmanda@gmail.com
-- Run this AFTER the user has registered via the app
-- Replace USER_UUID with the actual UUID from Supabase Auth

-- To get the UUID after registering, check Supabase Dashboard:
-- Authentication > Users > find darifrahmanda@gmail.com > copy User UID

-- Then run:
-- INSERT INTO profiles (id, full_name, role, created_at, updated_at)
-- VALUES ('USER_UUID', 'Admin', 'admin', NOW(), NOW())
-- ON CONFLICT (id) DO UPDATE SET role = 'admin', updated_at = NOW();

-- Or use the ADMIN_USER_ID env var and run: npx tsx prisma/seed.ts
