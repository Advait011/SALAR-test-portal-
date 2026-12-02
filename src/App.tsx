import { useEffect, useMemo, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CapabilitiesBento } from './components/CapabilitiesBento';
import { InteractiveDemo } from './components/InteractiveDemo';
import { SolutionsSection } from './components/SolutionsSection';
import { PricingSection, SelectedQuoteConfig } from './components/PricingSection';
import { ContactAndFaq } from './components/ContactAndFaq';
import { Footer } from './components/Footer';
import { OwnerConnectDrawer } from './components/OwnerConnectDrawer';
import { BillingCycle, PRICING_PLANS } from './data/platformData';
import {
  mapRemotePlansToStorefront,
  OwnerBootstrapPayload,
  salarApi,
  SalarConnectionStatus,
} from './services/salarApi';

export default function App() {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('yearly');
  const [selectedQuote, setSelectedQuote] = useState<SelectedQuoteConfig | null>(null);
  const [ownerDrawerOpen, setOwnerDrawerOpen] = useState(false);

  // Owner session token stays strictly in React memory (never persisted to storage)
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [ownerBootstrap, setOwnerBootstrap] = useState<OwnerBootstrapPayload | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<SalarConnectionStatus | null>(null);

  useEffect(() => {
    let active = true;
    salarApi
      .getStatus()
      .then((status) => {
        if (active) setConnectionStatus(status);
      })
      .catch(() => {
        if (active) {
          setConnectionStatus({
            connected: false,
            ownerConsoleUrl: 'https://salar-test-portal-lake.vercel.app/owner',
          });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === '#owner') {
        setOwnerDrawerOpen(true);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        setOwnerDrawerOpen((prev) => !prev);
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', syncHash);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const livePlans = useMemo(() => {
    if (!ownerBootstrap?.licensePlans?.length) return PRICING_PLANS;
    return mapRemotePlansToStorefront(ownerBootstrap.licensePlans, PRICING_PLANS);
  }, [ownerBootstrap]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectPlanConfig = (config: SelectedQuoteConfig) => {
    setSelectedQuote(config);
    scrollToSection('contact');
  };

  const handleCloseOwnerDrawer = () => {
    setOwnerDrawerOpen(false);
    if (window.location.hash === '#owner') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-950">
      <Navbar onStartTrial={() => scrollToSection('contact')} />

      <main className="flex-1">
        <HeroSection
          onStartTrial={() => scrollToSection('contact')}
          onJumpToDemo={() => scrollToSection('live-demo')}
          onJumpToPricing={() => scrollToSection('pricing')}
        />

        <CapabilitiesBento />

        <InteractiveDemo />

        <SolutionsSection onJumpToPricing={() => scrollToSection('pricing')} />

        <PricingSection
          plans={livePlans}
          billingCycle={billingCycle}
          onBillingCycleChange={setBillingCycle}
          onSelectPlanConfig={handleSelectPlanConfig}
        />

        <ContactAndFaq plans={livePlans} selectedQuote={selectedQuote} />
      </main>

      <Footer />

      <OwnerConnectDrawer
        open={ownerDrawerOpen}
        onClose={handleCloseOwnerDrawer}
        ownerToken={ownerToken}
        onTokenChange={setOwnerToken}
        bootstrap={ownerBootstrap}
        onBootstrapSync={setOwnerBootstrap}
        connectionStatus={connectionStatus}
      />
    </div>
  );
}
