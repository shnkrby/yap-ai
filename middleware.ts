import NextAuth from "next-auth"
import authConfig from "./auth.config"
 
const { auth } = NextAuth(authConfig)

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isAuthPage = req.nextUrl.pathname.startsWith('/login') || req.nextUrl.pathname.startsWith('/signup');
  const isPublicRoute = req.nextUrl.pathname === '/';

  if (isAuthPage) {
    if (isLoggedIn) {
      return Response.redirect(new URL('/chat', req.nextUrl));
    }
    return null;
  }

  if (!isLoggedIn && !isPublicRoute) {
    return Response.redirect(new URL('/login', req.nextUrl));
  }

  return null;
})

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
