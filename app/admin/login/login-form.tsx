"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(loginAction, {});
  return (
    <form action={action}>
      {state.error ? (
        <p className="adm-err" role="alert">
          {state.error}
        </p>
      ) : null}
      <label className="adm-field">
        <span>Email</span>
        <input name="email" type="email" autoComplete="username" required defaultValue={state.email ?? ""} key={state.email ?? ""} />
      </label>
      <label className="adm-field">
        <span>Mật khẩu</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <button className="adm-btn block" type="submit" disabled={pending}>
        {pending ? "Đang đăng nhập..." : "Đăng nhập"}
      </button>
    </form>
  );
}
