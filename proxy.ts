import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/env";

const PREFIXED = /^\/(ka|ru|en)(\/|$)/;
// Sections that are open to the public for now; everything else goes to the seminar page.
const OPEN = ["/seminars", "/participants", "/admin"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // /ka/... is the same as the unprefixed Georgian URL: keep one canonical address.
  if (pathname === "/ka" || pathname.startsWith("/ka/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const m = pathname.match(PREFIXED);
  const prefix = m ? `/${m[1]}` : "";
  const rest = m ? pathname.slice(prefix.length) || "/" : pathname;
  if (!OPEN.some((p) => rest === p || rest.startsWith(p + "/"))) {
    const url = request.nextUrl.clone();
    url.pathname = `${prefix}/seminars`;
    url.search = "";
    return NextResponse.redirect(url, 307);
  }

  // Georgian is served without a prefix: rewrite /seminars -> /ka/seminars internally.
  let response: NextResponse;
  if (PREFIXED.test(pathname)) {
    response = NextResponse.next({ request });
  } else {
    const url = request.nextUrl.clone();
    url.pathname = `/ka${pathname === "/" ? "" : pathname}`;
    response = NextResponse.rewrite(url, { request });
  }

  // Admin area: keep the Supabase session fresh and require sign-in.
  if (pathname.startsWith("/admin")) {
    const supabase = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (toSet) => {
          toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    });
    const { data: { user } } = await supabase.auth.getUser();
    if (!user && pathname !== "/admin/login") {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      return NextResponse.redirect(url);
    }
  }
  return response;
}

export const config = {
  // Everything except Next internals and files with an extension (images, icons, …).
  matcher: ["/((?!_next/|.*\\.[a-zA-Z0-9]+$).*)"],
};
