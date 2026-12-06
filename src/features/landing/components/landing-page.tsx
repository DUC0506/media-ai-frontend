'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth.store';
import type { PlanCode } from '../data/landing-content';
import { ClosingCtaFooter } from './closing-cta-footer';
import { EarlyAccessDialog } from './early-access-dialog';
import { FiveJobsSection } from './five-jobs-section';
import { HeroSection } from './hero-section';
import { InsightsSection } from './insights-section';
import { IntegrationsFaqSection } from './integrations-faq-section';
import { LandingHeader } from './landing-header';
import { PricingSection } from './pricing-section';
import { SetupStepperSection } from './setup-stepper-section';
import { StoriesSection } from './stories-section';
import { StudioPreviewSection } from './studio-preview-section';

export function LandingPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [selectedPlan, setSelectedPlan] = React.useState<PlanCode>('SME_STARTER');

  const navigateToRegisterOrStudio = (plan: PlanCode = 'SME_STARTER') => {
    if (isAuthenticated) {
      router.push('/studio');
      return;
    }
    if (plan === 'ENTERPRISE_CUSTOM') {
      setSelectedPlan(plan);
      setDialogOpen(true);
      return;
    }
    router.push(`/register?plan=${plan}`);
  };

  const openContactDialog = (plan: PlanCode = 'SME_STARTER') => {
    setSelectedPlan(plan);
    setDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <LandingHeader onOpenEarlyAccess={() => navigateToRegisterOrStudio('SME_STARTER')} />

      <main className="space-y-[90px] lg:space-y-[120px]">
        <HeroSection onOpenEarlyAccess={() => navigateToRegisterOrStudio('SME_STARTER')} />
        <StoriesSection />
        <FiveJobsSection />
        <StudioPreviewSection />
        <SetupStepperSection />
        <PricingSection onSelectPlan={(code) => navigateToRegisterOrStudio(code)} />
        <InsightsSection />
        <IntegrationsFaqSection onOpenEarlyAccess={() => openContactDialog('SME_STARTER')} />
        <ClosingCtaFooter onOpenEarlyAccess={() => navigateToRegisterOrStudio('SME_STARTER')} />
      </main>

      <EarlyAccessDialog
        key={selectedPlan}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        defaultPlan={selectedPlan}
      />
    </div>
  );
}
