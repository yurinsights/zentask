import { Navbar } from "./_components/navbar";
import { HeroSection } from "./_components/hero-section";
import {
  FeaturesSection,
  HowItWorksSection,
  TeamsSection,
  FaqSection,
} from "./_components/features-section";
import { ReportsSection } from "./_components/reports-section";
import { GovernanceSection } from "./_components/governance-section";
import { OpenSourceSection } from "./_components/open-source-section";
import { CtaSection } from "./_components/cta-section";
import { Footer } from "./_components/footer";
import { Symbols } from "./_components/icons";
import { RevealSections } from "./_components/reveal-sections";
import "./landing.css";

export default function Home() {
  return (
    <div className="landing" id="inicio">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:z-10 focus:bg-white focus:p-4"
        href="#conteudo"
      >
        Pular para o conteúdo
      </a>
      <Symbols />
      <Navbar />
      <main id="conteudo">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <ReportsSection />
        <GovernanceSection />
        <TeamsSection />
        <OpenSourceSection />
        <FaqSection />
        <CtaSection />
      </main>
      <Footer />
      <RevealSections />
    </div>
  );
}
