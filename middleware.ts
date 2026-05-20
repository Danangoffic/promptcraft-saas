import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // /dashboard/:path* → admin area (role=admin dijaga di masing-masing page via requireAdmin())
  // /prompts/:path*   → prompt library & detail untuk user yang sudah login
  // /account/:path*   → halaman profil user
  // /login & /register → agar session cookie di-refresh saat auth flow
  matcher: ["/dashboard/:path*", "/prompts/:path*", "/account/:path*", "/login", "/register"]
};
