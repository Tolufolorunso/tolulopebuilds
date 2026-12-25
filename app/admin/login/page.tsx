import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { getAdminSessionResult } from "@/lib/auth/session";

async function AdminLoginGate() {
  const session = await getAdminSessionResult();
  if (session.status === "authenticated") {
    redirect("/admin");
  }
  return <AdminLoginForm />;
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<AdminLoginForm />}>
      <AdminLoginGate />
    </Suspense>
  );
}
