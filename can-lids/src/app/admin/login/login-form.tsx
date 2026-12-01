"use client";

import { useActionState } from "react";
import { login } from "../actions";
import { Input } from "@/components/ui/form";
import { Button } from "@/components/ui/button";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} className="mt-6 space-y-4">
      <label htmlFor="password" className="block text-sm font-medium">Password</label>
      <Input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
      {state.error && <p role="alert" className="text-sm font-medium text-danger">{state.error}</p>}
      <Button type="submit" className="w-full" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</Button>
    </form>
  );
}
