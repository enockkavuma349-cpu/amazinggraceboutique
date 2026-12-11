import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import * as React from "react";
import { SiteLayout } from "@/components/shop/SiteLayout";
import { InventoryDashboard } from "@/components/admin/InventoryDashboard";
import { checkAdminAccess } from "@/lib/admin-gate.functions";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Inventory Log — Amazing Grace Boutique" },
      {
        name: "description",
        content:
          "Admin inventory log for Amazing Grace Boutique: fill product image slots, edit names, prices and stock, and review activity history.",
      },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Admin Inventory Log — Amazing Grace Boutique" },
      { property: "og:description", content: "Manage product slots, stock levels and activity history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminGate,
});

function AdminGate() {
  const { user, ready } = useAuth();
  const check = useServerFn(checkAdminAccess);
  const [state, setState] = React.useState<"loading" | "ok" | "denied">("loading");

  React.useEffect(() => {
    if (!ready) return;
    if (!user) { setState("denied"); return; }
    setState("loading");
    check().then((r) => setState(r.ok ? "ok" : "denied")).catch(() => setState("denied"));
  }, [ready, user, check]);

  if (state === "ok") return <AdminPage />;
  return (
    <SiteLayout>
      <div className="mx-auto flex max-w-md flex-col px-4 py-20 text-center">
        {state === "loading" ? (
          <p className="text-sm text-muted-foreground">Checking access…</p>
        ) : (
          <>
            <h1 className="font-serif text-3xl font-bold text-foreground">Admin only</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {user ? "This account doesn't have admin access." : "Please sign in with the admin account to continue."}
            </p>
            {!user && (
              <Link to="/login" className="mx-auto mt-6 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                Sign in
              </Link>
            )}
          </>
        )}
      </div>
    </SiteLayout>
  );
}

function AdminPage() {
 const navigate=useNavigate();
 return <SiteLayout><div className="mx-auto max-w-7xl px-4 py-10 text-foreground"><div className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="font-serif text-3xl font-bold">Admin · Inventory log</h1><p className="mt-1 text-sm text-muted-foreground">Add your own product slots, manage inventory and review customers, sales and gross profit. Saved for all shoppers.</p></div><button onClick={async()=>{await supabase.auth.signOut();navigate({to:'/',replace:true});}} className="min-h-11 rounded-md border border-border bg-card px-4 py-2 text-sm">Sign out</button></div><InventoryDashboard/></div></SiteLayout>;
}
