import { prisma } from "@/lib/prisma";
import { MenuBrowser } from "@/components/MenuBrowser";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Menu",
  description:
    "Explore wood-fired small plates, saffron biryanis, hearth breads, desserts, and botanical cocktails at Saffron & Ember.",
};

export default async function MenuPage() {
  const [categories, items] = await Promise.all([
    prisma.menuCategory.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.menuItem.findMany({
      where: { isAvailable: true },
      include: { category: { select: { id: true, slug: true, name: true, sortOrder: true } } },
      orderBy: [{ isSignature: "desc" }, { name: "asc" }],
    }),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 space-y-8">
      <header className="max-w-2xl space-y-3">
        <p className="text-xs uppercase tracking-[0.22em] text-[#B84A32] font-semibold">
          Seasonal Wood-Fired Menu
        </p>
        <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-[#221D1A] leading-tight">
          Crafted over oak embers &amp; heirloom spice.
        </h1>
        <p className="text-[#4E4540] leading-relaxed">
          Tap any dish to view allergens, adjust spice notes, or add it directly
          to your pickup or delivery bag.
        </p>
      </header>

      <MenuBrowser categories={categories} initialItems={items} />
    </div>
  );
}
