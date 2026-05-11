"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

type LoginFormData = z.infer<typeof schema>;

export const LoginForm = () => {
  const router = useRouter();
  const setSession = useAuthStore((state) => state.setSession);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm<LoginFormData>({
    resolver: zodResolver(schema),
    defaultValues: { email: "admin@example.com", password: "Admin@12345" }
  });

  const onSubmit = async (values: LoginFormData) => {
    const session = await authService.login(values);
    setSession(session.accessToken, session.user);
    router.push("/dashboard");
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm space-y-4 rounded border bg-white p-6 shadow-sm">
      <h1 className="text-xl font-semibold">Sign in</h1>
      <div>
        <label className="mb-1 block text-sm font-medium">Email</label>
        <input {...register("email")} className="w-full rounded border px-3 py-2" type="email" />
        {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium">Password</label>
        <input {...register("password")} className="w-full rounded border px-3 py-2" type="password" />
        {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
      </div>
      <button
        disabled={isSubmitting}
        className="w-full rounded bg-black px-4 py-2 text-white disabled:cursor-not-allowed disabled:opacity-60"
        type="submit"
      >
        {isSubmitting ? "Signing in..." : "Login"}
      </button>
    </form>
  );
};
