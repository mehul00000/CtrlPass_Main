import CategoryGrid from "@/components/marketplace/CategoryGrid";

export default function CategoriesPage() {
  return (
    <div className="pt-20">
      <div className="mx-auto max-w-[1440px] px-6 pt-16 lg:px-10">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent-soft">
          Directory
        </p>
        <h1 className="mt-4 font-display text-4xl font-bold uppercase tracking-tight text-white sm:text-6xl">
          All <span className="text-accent">Categories</span>
        </h1>
      </div>
      <CategoryGrid />
    </div>
  );
}
