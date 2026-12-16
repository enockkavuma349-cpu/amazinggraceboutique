import { createFileRoute, Link } from "@tanstack/react-router";
import * as React from "react";
import { KeyRound } from "lucide-react";
import { SiteLayout } from "@/components/shop/SiteLayout";
import { KitengePageBanner } from "@/components/shop/KitengePageBanner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password — Amazing Grace Boutique" },
      { name: "description", content: "Securely choose a new Amazing Grace Boutique account password." },
      { property: "og:title", content: "Choose a new password — Amazing Grace Boutique" },
      { property: "og:description", content: "Securely choose a new account password." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [password, setPassword] = React.useState("");
  const [confirmation, setConfirmation] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState<string | null>(null);
  const [updated, setUpdated] = React.useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage(null);
    if (password !== confirmation) {
      setMessage("The two passwords do not match.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setMessage("This reset link is invalid or has expired. Request a new link from the sign-in page.");
      return;
    }
    setPassword("");
    setConfirmation("");
    setUpdated(true);
  }

  return (
    <SiteLayout>
      <KitengePageBanner eyebrow="Account security" title="Choose a new password" description="Use the secure link sent to your email." icon={KeyRound} motif="diamonds" />
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-lg border border-border bg-card p-6">
          {updated ? (
            <div className="space-y-4 text-center">
              <p role="status" className="text-sm text-foreground">Your password has been updated. You can now open the admin page.</p>
              <Link to="/admin" className="inline-flex min-h-11 items-center justify-center rounded-md bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground">
                Open admin
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <p className="text-sm text-muted-foreground">This form works only after opening the password-reset link from your email.</p>
              <label className="block text-sm font-medium text-foreground">
                New password
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                />
              </label>
              <label className="block text-sm font-medium text-foreground">
                Confirm new password
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmation}
                  onChange={(event) => setConfirmation(event.target.value)}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                />
              </label>
              {message && <p role="alert" className="text-sm text-destructive">{message}</p>}
              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? "Updating…" : "Update password"}
              </Button>
              <Link to="/login" className="block text-center text-sm text-primary underline">Back to sign in</Link>
            </form>
          )}
        </div>
      </div>
    </SiteLayout>
  );
}
