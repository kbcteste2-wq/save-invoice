import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Connexion",
};

export default function LoginPage() {
  return (
    <main className="from-brand-green-dark via-brand-green to-brand-green-light relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br p-6">
      <div className="bg-brand-orange-light/30 absolute -top-24 -right-24 size-72 rounded-full blur-3xl" />
      <div className="bg-brand-pepper/20 absolute -bottom-24 -left-24 size-72 rounded-full blur-3xl" />

      <Card className="animate-in fade-in-0 zoom-in-95 relative w-full max-w-md border-white/20 bg-white/95 shadow-2xl backdrop-blur">
        <CardHeader className="items-center text-center">
          <Image
            src="/logo/logo.png"
            alt="Ouattara Barakissa Fruits & Legumes"
            width={220}
            height={120}
            priority
            className="h-auto w-48"
          />
          <CardTitle className="font-heading text-2xl">Espace de gestion</CardTitle>
          <CardDescription>Connectez-vous pour acceder a votre tableau de bord.</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense>
            <LoginForm />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  );
}
