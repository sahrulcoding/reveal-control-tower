import { BrandLogo } from "@/components/shared/brand-lockup";

export const dynamic = "force-dynamic";
export const metadata = { title: "Demo sign in", robots: { index: false, follow: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const invalid = (await searchParams).error === "invalid";
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <section className="w-full max-w-md rounded-lg border border-border bg-card p-8 shadow-sm" aria-labelledby="login-title">
        <BrandLogo />
        <p className="mt-6 text-xs font-semibold tracking-widest text-primary">REVEAL</p>
        <h1 id="login-title" className="mt-2 text-2xl font-semibold">Competition demo</h1>
        <p className="mt-3 text-sm text-muted-foreground">Sign in with the demo credentials provided by the presenter.</p>
        {invalid && <p role="alert" className="mt-5 text-sm text-destructive">Username or password is incorrect. Try again.</p>}
        <form action="/api/auth/login" method="post" className="mt-6 space-y-5">
          <div>
            <label htmlFor="username" className="mb-2 block text-sm font-medium">Username</label>
            <input id="username" name="username" type="text" autoComplete="username" required maxLength={64} className="h-11 w-full rounded border border-input bg-background px-3" />
          </div>
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required maxLength={512} className="h-11 w-full rounded border border-input bg-background px-3" />
          </div>
          <button type="submit" className="h-11 w-full rounded bg-primary px-4 font-medium text-primary-foreground hover:opacity-90">Sign in</button>
        </form>
        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">Synthetic data only. Each browser has its own demo workspace.</p>
      </section>
    </main>
  );
}
