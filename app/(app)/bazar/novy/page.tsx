import Link from "next/link";
import { ListingForm } from "@/components/listing-form";
import { pageMember } from "@/lib/membership";

export default async function NovyInzeratPage() {
  const { sbor } = await pageMember();
  return (
    <>
      <Link href="/bazar" className="back-link">
        ← Zpět na bazar
      </Link>
      <ListingForm sborName={sbor.name} />
    </>
  );
}
