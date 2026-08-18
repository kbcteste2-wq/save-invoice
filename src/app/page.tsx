import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="from-brand-green-light/10 via-background to-brand-orange-light/10 flex min-h-screen flex-col items-center justify-center gap-8 bg-gradient-to-br px-6 text-center">
      <Image
        src="/logo/logo.png"
        alt="Ouattara Barakissa Fruits & Legumes"
        width={360}
        height={200}
        priority
        className="h-auto w-64 sm:w-80"
      />
      <div className="space-y-3">
        <h1 className="font-heading text-3xl font-bold text-foreground sm:text-4xl">
          Gestion commerciale Ouattara Barakissa
        </h1>
        <p className="text-muted-foreground mx-auto max-w-md font-body text-sm sm:text-base">
          Ventes, factures normalisees et paiements partenaires, reunis dans un seul espace de
          travail.
        </p>
      </div>
      <Button asChild size="lg" variant="gradient">
        <Link href="/login">
          Accéder à mon espace
          <ArrowRight className="size-4" />
        </Link>
      </Button>
    </main>
  );
}
