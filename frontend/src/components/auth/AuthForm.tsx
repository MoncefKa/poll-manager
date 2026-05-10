import { useState } from "react";
import { Mail, LockKeyhole } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Input } from "../ui/Input";

export function AuthForm() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signIn, signUp, error } = useAuth();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLocalError(null);
    setIsSubmitting(true);

    try {
      if (mode === "login") {
        await signIn({ email, password });
      } else {
        await signUp({ email, password });
      }
    } catch (caught) {
      setLocalError(
        caught instanceof Error ? caught.message : "Authentication failed",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="auth-card">
      <div className="section-heading centered">
        <span className="eyebrow">Welcome</span>
        <h1>
          {mode === "login"
            ? "Sign in to your workspace"
            : "Create your account"}
        </h1>
        <p>
          Use Supabase authentication. Your poll and meeting data can stay in
          your own backend.
        </p>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          icon={<Mail size={16} />}
          required
        />

        <Input
          label="Password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          icon={<LockKeyhole size={16} />}
          required
          minLength={6}
        />

        {localError || error ? (
          <div className="alert danger">{localError || error}</div>
        ) : null}

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? "Please wait..."
            : mode === "login"
              ? "Sign in"
              : "Create account"}
        </Button>
      </form>

      <button
        className="text-button"
        type="button"
        disabled={isSubmitting}
        onClick={() => {
          setLocalError(null);
          setMode(mode === "login" ? "register" : "login");
        }}
      >
        {mode === "login"
          ? "Need an account? Register"
          : "Already have an account? Sign in"}
      </button>
    </Card>
  );
}
