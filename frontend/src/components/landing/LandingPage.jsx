import { TRANSLATIONS } from '../../data/translations';
import { SiteNavbar } from './SiteNavbar';
import { HeroSection } from './HeroSection';
import { ProblemSolutionSection } from './ProblemSolutionSection';
import { FeaturesSection } from './FeaturesSection';
import { HowItWorksSection } from './HowItWorksSection';
import { AssistantCtaSection } from './AssistantCtaSection';
import { AboutSafetySection } from './AboutSafetySection';
import { FaqSection } from './FaqSection';
import { HelpContactSection } from './HelpContactSection';
import { LandingFooter } from './LandingFooter';
import './landing.css';

export function LandingPage({ language, onToggleLanguage }) {
  const copy = TRANSLATIONS[language];

  return (
    <div className="landing-page">
      <SiteNavbar
        copy={copy}
        language={language}
        onToggleLanguage={onToggleLanguage}
      />
      <main>
        <HeroSection copy={copy} />
        <ProblemSolutionSection copy={copy} />
        <FeaturesSection copy={copy} />
        <HowItWorksSection copy={copy} />
        <AssistantCtaSection copy={copy} />
        <AboutSafetySection copy={copy} />
        <FaqSection copy={copy} />
        <HelpContactSection copy={copy} />
      </main>
      <LandingFooter copy={copy} />
    </div>
  );
}
