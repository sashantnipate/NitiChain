import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const isPublicRoute = createRouteMatcher([
  '/sign-in(.*)', 
  '/sign-up(.*)'
]);

export default clerkMiddleware(async (auth, req) => {
  const authObject = await auth();
  const { userId, orgId, sessionClaims } = authObject;
  const { pathname } = req.nextUrl;

  if (isPublicRoute(req)) {
    return NextResponse.next();
  }

  if (!userId) {
    if (pathname.startsWith('/private')) {
      return NextResponse.redirect(new URL('/sign-in', req.url));
    }

    if (pathname === '/') {
      return NextResponse.redirect(new URL('/sign-in', req.url));
    }

    return authObject.redirectToSignIn({ returnBackUrl: req.url });
  }

  const orgType = (sessionClaims?.org_metadata as any)?.type;

  if (orgId && orgType === 'private') {
    if (!pathname.startsWith('/private')) {
      return NextResponse.redirect(new URL('/private', req.url));
    }
  } 
  else if (!orgId) {
    if (pathname.startsWith('/private')) {
      return NextResponse.redirect(new URL('/', req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};