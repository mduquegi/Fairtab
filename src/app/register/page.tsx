import { AmbientBackdrop } from "@/components/ui/ambient-backdrop";
import { AuthForm } from "@/modules/auth/components/auth-form";

export default function RegisterPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-12">
      <AmbientBackdrop />
      <div className="relative z-10 flex w-full justify-center">
        <AuthForm mode="register" />
      </div>
    </main>
  );
}
