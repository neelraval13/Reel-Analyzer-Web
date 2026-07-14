import React from "react";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import KeysManager from "@/components/KeysManager";

/**
 * Server-side gate. This replaces what middleware used to do: it reads the
 * session cookie on the server and redirects unauthenticated visitors to the
 * login page before any admin UI is sent. The BFF routes enforce the same
 * check independently, so this is defense in depth, not the only guard.
 *
 * `React.FC` accepts an async component because React 19's `ReactNode`
 * includes `Promise<AwaitedReactNode>`.
 */
const AdminPage: React.FC = async () => {
  if (!(await requireAdmin())) {
    redirect("/admin/login");
  }

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-10">
      <KeysManager />
    </main>
  );
};

export default AdminPage;
