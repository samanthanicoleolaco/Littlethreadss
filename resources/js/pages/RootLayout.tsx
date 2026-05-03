import { Outlet, Link, createRootRoute, useLocation } from "@tanstack/react-router";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { StoreProvider } from "../lib/store";
import { Toaster } from "sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cloud px-4">
      <div className="max-w-md text-center">
        <h1 className="text-8xl font-display font-bold text-gradient">404</h1>
        <h2 className="mt-4 text-2xl font-display font-semibold">Page lost in the clouds</h2>
        <p className="mt-2 text-sm text-muted-foreground">Let's find a story together.</p>
        <Link to="/" className="mt-6 inline-flex h-11 px-6 items-center rounded-full bg-primary text-primary-foreground font-semibold hover:scale-105 transition-transform shadow-soft">Go home</Link>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

export function RootComponent() {
  const { pathname } = useLocation();
  const isSpecialPage = pathname.includes("/auth") || pathname.startsWith("/admin") || pathname.startsWith("/customer");

  return (
    <div className="min-h-screen bg-white">
      {!isSpecialPage && (
        <StoreProvider>
          <Navbar />
        </StoreProvider>
      )}
      
      <main>
        <Outlet />
      </main>

      {!isSpecialPage && (
        <StoreProvider>
          <Footer />
        </StoreProvider>
      )}
      
      <Toaster position="top-center" />
    </div>
  );
}
