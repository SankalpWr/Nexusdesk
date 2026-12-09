import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useITSM } from "./store";
import mark from "@/assets/agentic-mark.png";
import { toast } from "sonner";
export function Auth() {
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);
  const { user } = useITSM();
  const navigate = useNavigate();
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (forgot) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin + "/reset-password",
        });
        if (error) throw error;
        toast.success("Check your email for a password-reset link.");
      } else if (signup) {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin, data: { display_name: name } },
        });
        if (error) throw error;
        if (!data.session) toast.success("Check your email to confirm your account.");
        else await navigate({ to: "/" });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await navigate({ to: "/" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  }
  async function oauth(provider: "google") {
    const r = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: window.location.origin },
    });
    if (r.error) toast.error(r.error.message);
    else if (!r.redirected) await navigate({ to: "/" });
  }
  return (
    <main className="page-body auth-page">
      <div className="auth-panel">
        <img src={mark} width={43} height={43} alt="NexusDesk" />
        <h1>
          {user
            ? "Your workspace"
            : forgot
              ? "Reset your password"
              : signup
                ? "Create your workspace"
                : "Welcome back"}
        </h1>
        <p>
          {user
            ? "You are signed in to your private organization."
            : "Sign in to NexusDesk for saved AI conversations."}
        </p>
        {user ? (
          <>
            <p>{user.email}</p>
            <Button
              onClick={async () => {
                await supabase.auth.signOut();
                toast.success("Signed out.");
              }}
            >
              Sign out
            </Button>
          </>
        ) : (
          <>
            <form onSubmit={submit}>
              {signup && !forgot && (
                <>
                  <label htmlFor="display-name">Display name</label>
                  <input
                    id="display-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </>
              )}
              <label htmlFor="email">Work email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              {!forgot && (
                <>
                  <label htmlFor="password">Password</label>
                  <input
                    id="password"
                    type="password"
                    minLength={8}
                    autoComplete={signup ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </>
              )}
              <Button className="w-full mt-5" disabled={busy}>
                {busy
                  ? "Please wait..."
                  : forgot
                    ? "Send reset link"
                    : signup
                      ? "Create account"
                      : "Sign in"}
              </Button>
            </form>
            {!forgot && (
              <>
                <Button variant="link" className="action-link mt-3" onClick={() => setForgot(true)}>
                  Forgot password?
                </Button>
                <div className="auth-divider">or continue with</div>
                <Button
                  variant="outline"
                  className="w-full mb-3"
                  onClick={() => void oauth("google")}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                  Continue with Google
                </Button>
              </>
            )}
            <Button
              variant="link"
              className="w-full mt-4 text-xs"
              onClick={() => {
                setForgot(false);
                setSignup(!signup);
              }}
            >
              {forgot
                ? "Back to sign in"
                : signup
                  ? "Already have an account? Sign in"
                  : "New to NexusDesk? Create an account"}
            </Button>
          </>
        )}
        <Button variant="link" className="w-full mt-4 text-xs" asChild>
          <Link to="/">Back to demo workspace</Link>
        </Button>
      </div>
    </main>
  );
}
export function ResetPassword() {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <main className="page-body auth-page">
      <div className="auth-panel">
        <h1>Set a new password</h1>
        <p>Choose a secure password for your NexusDesk account.</p>
        {done ? (
          <Button asChild>
            <Link to="/auth">Return to sign in</Link>
          </Button>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const {
                data: { session },
              } = await supabase.auth.getSession();
              const recovery = window.location.hash.includes("type=recovery");
              if (!session && !recovery) {
                toast.error("Open the password-reset link from your email first.");
                return;
              }
              setBusy(true);
              const { error } = await supabase.auth.updateUser({ password });
              setBusy(false);
              if (error) toast.error(error.message);
              else {
                setDone(true);
                toast.success("Password updated.");
              }
            }}
          >
            <label htmlFor="new-password">New password</label>
            <input
              id="new-password"
              type="password"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Button className="w-full mt-5" disabled={busy}>
              Update password
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
