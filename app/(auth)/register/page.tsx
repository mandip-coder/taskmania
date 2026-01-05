import Link from "next/link";
import { RegisterForm } from "@/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <div className="bg-card p-8 rounded-lg shadow-lg border">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold">TaskMania</h1>
        <p className="text-muted-foreground mt-2">
          Create your account
        </p>
      </div>

      <RegisterForm />

      <div className="mt-6 text-center text-sm">
        <p className="text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-primary hover:underline font-medium"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
