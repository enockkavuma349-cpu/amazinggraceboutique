import { createFileRoute, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { LogIn } from "lucide-react";
import { SiteLayout } from "@/components/shop/SiteLayout";
import { KitengePageBanner } from "@/components/shop/KitengePageBanner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Amazing Grace Boutique" },
      { name: "description", content: "Sign in to your Amazing Grace Boutique account." },
      { property: "og:title", content: "Sign in — Amazing Grace Boutique" },
      { property: "og:description", content: "Sign in to your Amazing Grace Boutique account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { user, ready } = useAuth();
  const [mode, setMode] = React.useState<"in" | "up" | "reset">("in");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [msg, setMsg] = React.useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    if (mode === "reset") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setBusy(false);
      if (error) return setMsg(error.message);
      setMsg("Check your email for a secure link to choose a new password.");
      return;
    }
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return setMsg(error.message);
      navigate({ to: "/" });
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      setBusy(false);
      if (error) return setMsg(error.message);
      setMsg("Check your email and tap the confirmation link to finish creating your account.");
    }
  }

  async function google() {
    setMsg(null);
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) return setMsg("Google sign-in failed. Please try again.");
    if (result.redirected) return;
    navigate({ to: "/" });
  }

  function changeMode(next: "in" | "up" | "reset") {
    setMode(next);
    setPassword("");
    setMsg(null);
  }

  return (
    <SiteLayout>
      <KitengePageBanner eyebrow="Welcome" title="Sign in" description="Access your account." icon={LogIn} motif="diamonds" />
      <div className="mx-auto max-w-md px-4 py-12">
        {ready && user ? (
          <div className="space-y-4 rounded-lg border border-border bg-card p-6 text-center">
            <p className="text-sm text-foreground">
              Signed in as <strong>{user.email}</strong>
            </p>
            <Button variant="outline" onClick={() => supabase.auth.signOut()}>
              Sign out
            </Button>
          </div>
        ) : (
          <div className="space-y-5 rounded-lg border border-border bg-card p-6">
            {mode !== "reset" && (
              <>
                <Button type="button" variant="outline" className="w-full" onClick={google}>
                  Continue with Google
                </Button>
                <div className="text-center text-xs text-muted-foreground">or use your email</div>
              </>
            )}
            <form onSubmit={submit} className="space-y-3">
              {mode === "reset" && (
                <p className="text-sm text-muted-foreground">Enter your account email and we’ll send you a secure password-reset link.</p>
              )}
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                aria-label="Email"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
              />
              {mode !== "reset" && (
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete={mode === "in" ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  aria-label="Password"
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                />
              )}
              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? "Please wait…" : mode === "in" ? "Sign in" : mode === "up" ? "Create account" : "Send reset link"}
              </Button>
            </form>
            {msg && <p role="status" className="text-sm text-muted-foreground">{msg}</p>}
            {mode === "in" && (
              <button type="button" className="w-full text-center text-sm text-primary underline" onClick={() => changeMode("reset")}>
                Forgot password?
              </button>
            )}
            <button
              type="button"
              className="w-full text-center text-sm text-primary underline"
              onClick={() => changeMode(mode === "in" ? "up" : "in")}
            >
              {mode === "in" ? "No account? Create one" : "Have an account? Sign in"}
            </button>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
