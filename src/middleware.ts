import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/explore(.*)",
  "/become-expert",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/terms",
  "/privacy",
  "/refund-policy",
  "/checkout/success",
  "/checkout/cancelled",
  "/api/stripe/webhook",
  "/api/experts(.*)",
  "/api/cron/(.*)",
  "/sitemap.xml",
  "/robots.txt",
]);

function isPublicExpertProfile(pathname: string) {
  return /^\/expert\/(?!dashboard(?:\/|$))[a-zA-Z0-9_-]+\/?$/.test(pathname);
}

export default clerkMiddleware(async (auth, req) => {
  if (isPublicRoute(req) || isPublicExpertProfile(req.nextUrl.pathname)) {
    return;
  }
  await auth.protect();
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
