import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { login, register } from "@/api/generated/auth/auth";
import { toApiProblem } from "@/lib/apiError";
import { markStarted } from "@/lib/session";
import { tokenReceived } from "@/store/authSlice";
import { useAppDispatch } from "@/store/hooks";
import { toastShown } from "@/store/uiSlice";

type AuthError =
  | "INVALID_CREDENTIALS"
  | "EMAIL_TAKEN"
  | "RATE_LIMITED"
  | "VALIDATION_FAILED"
  | "network"
  | "generic";

const KNOWN: readonly string[] = ["INVALID_CREDENTIALS", "EMAIL_TAKEN", "RATE_LIMITED", "VALIDATION_FAILED"];

function toAuthError(error: unknown): AuthError {
  const problem = toApiProblem(error);
  if (problem.status === 0) return "network";
  if (problem.status === 429) return "RATE_LIMITED";
  if (problem.status === 400) return "VALIDATION_FAILED";
  return problem.code && KNOWN.includes(problem.code) ? (problem.code as AuthError) : "generic";
}

export function useAuthFormLogic() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signIn" | "register">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showForgot, setShowForgot] = useState(false);

  const mutation = useMutation({
    mutationFn: () =>
      mode === "register"
        ? register({ email: email.trim(), password, displayName: displayName.trim() || null })
        : login({ email: email.trim(), password }),
    onSuccess: (token) => {
      dispatch(tokenReceived(token.accessToken));
      dispatch(toastShown({ kind: "success", message: "signedIn" }));
      markStarted();
      void navigate({ to: "/apartments" });
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (canSubmit) mutation.mutate();
  };

  const canSubmit = email.trim().length > 0 && password.length > 0;

  return {
    mode,
    email,
    setEmail,
    password,
    setPassword,
    displayName,
    setDisplayName,
    showForgot,
    toggleForgot: () => setShowForgot((v) => !v),
    toggleMode: () => {
      setMode((m) => (m === "signIn" ? "register" : "signIn"));
      mutation.reset();
    },
    submit,
    canSubmit,
    pending: mutation.isPending,
    error: mutation.error ? toAuthError(mutation.error) : null,
  };
}
