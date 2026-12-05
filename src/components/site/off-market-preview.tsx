import { ArrowRight, FileLock2, Globe2, LockKeyhole, Maximize, ShieldCheck, TrendingUp } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import palm from "@/assets/palm-preview.jpg.asset.json";
import newYork from "@/assets/new-york-preview.jpg.asset.json";
import saadiyat from "@/assets/saadiyat-preview.jpg.asset.json";

const previews = [
  { title: "Palm Jumeirah Waterfront Villa (Dubai)", image: palm.url, size: "8,500", roi: "8.4%", location: "Dubai · Palm Jumeirah" },
  { title: "Billionaires’ Row Penthouse (New York)", image: newYork.url, size: "6,200", roi: "6.2%", location: "New York · Billionaires’ Row" },
  { title: "Saadiyat Island Beach Residence (Abu Dhabi)", image: saadiyat.url, size: "4,800", roi: "7.9%", location: "Abu Dhabi · Saadiyat Island" },
];

function unlock() {
  const target = document.getElementById("private-access");
  if (!target) return;
  target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
  const name = document.getElementById("oa-name");
  if (name instanceof HTMLInputElement) name.focus({ preventScroll: true });
}

export function OffMarketPreview() {
  return (
    <>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16" aria-labelledby="preview-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-primary">Private collection · Three exceptional markets</p>
            <h2 id="preview-title" className="mt-3 text-3xl font-medium sm:text-4xl">Exclusive Off-Market Preview</h2>
          </div>
          <span className="flex items-center gap-2 text-xs text-muted-foreground"><LockKeyhole className="size-4 text-primary" />By private introduction</span>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {previews.map((preview) => (
            <article key={preview.title} className="flex min-w-0 flex-col overflow-hidden rounded-lg border bg-card shadow-card">
              <div className="relative aspect-[4/3]">
                <img src={preview.image} alt={`Illustrative architecture for ${preview.title}`} width={1472} height={1104} loading="lazy" className="size-full object-cover" />
                <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-sm bg-navy px-2.5 py-1.5 text-xs font-semibold text-gold"><LockKeyhole className="size-3" />Private preview</span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-muted-foreground">{preview.location}</p>
                <h3 className="mt-2 min-h-20 text-xl font-medium leading-snug">{preview.title}</h3>
                <dl className="mt-4 grid grid-cols-2 gap-3 border-y py-4 text-sm">
                  <div><dt className="text-xs text-muted-foreground">Illustrative annual ROI</dt><dd className="mt-1 flex items-center gap-1.5 font-semibold"><TrendingUp className="size-4 text-primary" />{preview.roi}</dd></div>
                  <div><dt className="text-xs text-muted-foreground">Indicative size</dt><dd className="mt-1 flex items-center gap-1.5 font-semibold"><Maximize className="size-4 text-primary" />{preview.size} sq ft</dd></div>
                </dl>
                <div className="relative mt-4 flex h-14 items-center justify-between overflow-hidden bg-muted px-4" aria-label="Exact price and floor plan are private">
                  <div aria-hidden="true" className="select-none blur-sm"><p className="font-display text-lg">Private price</p><span className="text-xs">Floor plan & dossier</span></div>
                  <FileLock2 className="size-5 text-primary" />
                </div>
                <Button className="mt-4 w-full" onClick={unlock}><LockKeyhole />Unlock Price & Dossier</Button>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Concept previews with illustrative imagery, sizes and annual ROI estimates—not active listings or guaranteed returns. Availability, pricing and dossiers are subject to confirmation.</p>
      </section>
      <div className="border-y bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-12 gap-y-4 px-4 py-5 text-sm sm:px-6" aria-label="Our commitments">
          <span className="flex items-center gap-2"><Globe2 className="size-4 text-primary" />USA · Dubai · Abu Dhabi</span>
          <span className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" />Private access requests</span>
          <span className="flex items-center gap-2"><TrendingUp className="size-4 text-primary" />Transparent investment projections</span>
        </div>
      </div>
      <section className="bg-navy text-navy-foreground" aria-labelledby="roi-cta-title">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-center">
          <div><p className="eyebrow text-gold">Yieldstone investment intelligence</p><h2 id="roi-cta-title" className="mt-3 text-2xl font-medium sm:text-3xl">Calculate Your Dubai vs. USA Property ROI</h2><p className="mt-3 text-sm text-navy-muted">Explore rental income, cash flow and 10-year returns in USD or AED.</p></div>
          <Button asChild variant="hero" size="lg" className="shrink-0"><Link to="/roi-calculator">Calculate my ROI <ArrowRight /></Link></Button>
        </div>
      </section>
    </>
  );
}