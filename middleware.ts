import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher(["/login(.*)", "/api/webhooks/(.*)"]);

export default clerkMiddleware(
  async (auth, request) => {
    if (isPublicRoute(request)) return;

    const { userId } = await auth();
    if (!userId) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  },
  {
    contentSecurityPolicy: {
      directives: {
        "img-src": ["data:"],
        "object-src": ["none"],
        "base-uri": ["self"],
        "frame-ancestors": ["none"],
      },
    },
  },
);

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
