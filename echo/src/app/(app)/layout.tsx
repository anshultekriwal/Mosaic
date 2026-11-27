import { DemoBanner, Footer, MobileNav, SiteHeader } from "@/components/shell/Nav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DemoBanner />
      <SiteHeader />
      <main id="main" className="organic-bg min-h-[70vh] pb-16">
        {children}
      </main>
      <div className="pb-20 lg:pb-0">
        <Footer />
      </div>
      <MobileNav />
    </>
  );
}
