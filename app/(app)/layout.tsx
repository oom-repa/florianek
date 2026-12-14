import { Shell } from "@/components/shell";
import { pageMember } from "@/lib/membership";

// Všechny moduly: postranní menu (na mobilu vysouvací) a horní lišta podle prototypu.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { sbor, member } = await pageMember();
  return (
    <Shell sborName={sbor.name} userName={member.name.split(" ")[0]}>
      {children}
    </Shell>
  );
}
