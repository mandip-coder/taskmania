import Link from "next/link";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div className="bg-card p-8 rounded-lg shadow-lg border">
      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold">TaskMania</h1>
        <p className="text-muted-foreground mt-2">
          Sign in to your account
        </p>
      </div>

      <LoginForm />

      <div className="mt-6 text-center text-sm">
        <p className="text-muted-foreground">
          Don't have an account?{" "}
          <Link
            href="/register"
            className="text-primary hover:underline font-medium"
          >
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
