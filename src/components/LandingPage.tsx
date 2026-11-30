import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Globe,
  Home,
  LayoutDashboard,
  Menu,
  Mic,
  ReceiptIndianRupee,
  Save,
  ShieldCheck,
  ShoppingBag,
  Store,
  TrendingUp,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import heroCommunityImg from '../assets/images/hero_hisaab_community_1796049398810.jpg';
import aboutLedgerImg from '../assets/images/about_livelihood_ledger_1796049397992.jpg';
import workShopsVendorsImg from '../assets/images/work_shops_vendors_1796049400317.jpg';
import workServicesEntrepreneursImg from '../assets/images/work_services_entrepreneurs_1796049400818.jpg';
import { getLandingCopy } from '../i18n/landingTranslations.ts';
import {
  getLanguageOption,
  getTranslations,
  LANGUAGE_OPTIONS,
} from '../i18n/translations.ts';
import type { ActiveLanguage } from '../types.ts';
import { BrandMark } from './BrandLogo.tsx';

interface LandingPageProps {
  language: ActiveLanguage;
  hasMatchingVoice: boolean;
  onSelectLanguage: (lang: ActiveLanguage) => void;
  onOpenLogin: () => void;
  onOpenSignUp: () => void;
}

const WORK_TYPE_ICONS = [Store, Briefcase, UserCheck, ShoppingBag, Wrench, Home] as const;
const STEP_ICONS = [Mic, ClipboardCheck, Save, TrendingUp] as const;

export function LandingPage({
  language,
  hasMatchingVoice,
  onSelectLanguage,
  onOpenLogin,
  onOpenSignUp,
}: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langPickerOpen, setLangPickerOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [aboutImgFailed, setAboutImgFailed] = useState(false);
  const [shopsImgFailed, setShopsImgFailed] = useState(false);
  const [servicesImgFailed, setServicesImgFailed] = useState(false);

  const t = getTranslations(language);
  const lc = getLandingCopy(language);
  const selectedOption = getLanguageOption(language);

  const navItems = [
    { id: 'home', label: lc.navHome },
    { id: 'about', label: lc.navAbout },
    { id: 'features', label: lc.navFeatures },
    { id: 'how-it-works', label: lc.navHowItWorks },
  ] as const;

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleChooseLanguage = (code: ActiveLanguage) => {
    onSelectLanguage(code);
    setLangPickerOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-dvh bg-[#FAF8F5] text-[#1F122B] flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 h-14 md:h-16 bg-white/95 backdrop-blur-md border-b border-[#E6DFEE]">
        <div className="max-w-6xl mx-auto h-full px-3 sm:px-6 flex items-center justify-between gap-2 md:gap-6">
          {/* Left: Logo + Brand Name */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home');
            }}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A1D6B] rounded-lg"
          >
            <BrandMark size={32} />
            <span className="text-base sm:text-xl font-bold tracking-tight text-[#4A1D6B] whitespace-nowrap">
              {t.appName}
            </span>
          </a>

          {/* Center: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-6 text-sm font-semibold text-[#5C4E69]"
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                className="py-1 whitespace-nowrap shrink-0 hover:text-[#4A1D6B] hover:underline underline-offset-8 decoration-2 transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Upper-Right: Choose Your Language + Login + Sign Up */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setLangPickerOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={langPickerOpen}
              aria-label={`${lc.chooseLanguageShort} (${selectedOption.nativeName})`}
              className="min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-[#FAF8F5] border border-[#DFD5EB] hover:border-[#4A1D6B] text-[#4A1D6B] text-xs sm:text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{lc.chooseLanguageShort}</span>
              <span className="hidden sm:inline text-[#CFC2DF]" aria-hidden="true">
                ·
              </span>
              <span className="font-bold">{selectedOption.nativeName}</span>
              <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenLogin}
              className="min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-[#4A1D6B] hover:bg-[#F4EEF9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lc.loginBtn}
            </button>
            <button
              type="button"
              onClick={onOpenSignUp}
              className="min-h-[40px] px-3 sm:px-4 py-1.5 rounded-xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] text-xs sm:text-sm font-bold shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {lc.signUpBtn}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#E6DFEE] text-[#4A1D6B] hover:bg-[#F4EEF9] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-[#E6DFEE] px-4 py-3 shadow-sm space-y-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setLangPickerOpen(true);
              }}
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#FAF8F5] border border-[#DFD5EB] text-sm font-bold text-[#4A1D6B] flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Globe className="w-4 h-4 shrink-0" />
                <span>{lc.chooseLanguageShort}</span>
              </span>
              <span>{selectedOption.nativeName}</span>
            </button>

            <nav aria-label="Mobile Navigation" className="flex flex-col gap-1">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.id);
                  }}
                  className="min-h-[44px] px-3 flex items-center rounded-xl text-sm font-semibold text-[#1F122B] hover:bg-[#FAF8F5]"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section id="home" className="pt-10 pb-14 sm:pt-14 sm:pb-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Hero Copy */}
              <div className="lg:col-span-6 space-y-5">
                <p className="text-base sm:text-lg font-bold text-[#4A1D6B]">{lc.heroTagline}</p>

                <h1 className="text-[2.25rem] sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-[#1F122B] leading-[1.12] [text-wrap:balance]">
                  {lc.heroTitle}
                </h1>

                <p className="text-base sm:text-lg text-[#4B3F59] leading-relaxed max-w-xl">
                  {lc.heroSubtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <button
                    type="button"
                    onClick={onOpenSignUp}
                    className="min-h-[52px] px-7 py-3 rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] font-bold text-base flex items-center gap-2 shadow-sm transition-all active:scale-[0.99] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{lc.getStartedBtn}</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('features')}
                    className="min-h-[52px] px-6 py-3 rounded-2xl bg-white border border-[#CFC2DF] hover:border-[#4A1D6B] text-[#4A1D6B] font-bold text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {lc.exploreFeaturesBtn}
                  </button>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#5C4E69]">
                  <span>{lc.heroMeta[0]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lc.heroMeta[1]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lc.heroMeta[2]}</span>
                </div>
              </div>

              {/* Hero Cohesive Visual */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl overflow-hidden border border-[#E6DFEE] bg-white shadow-sm">
                  {!heroImgFailed ? (
                    <img
                      src={heroCommunityImg}
                      alt="Diverse Indian small-business owners, a shopkeeper, a woman entrepreneur, a service provider, and a vendor using Hisaab Bol on smartphones with voice, payment confirmation, earnings, and ledger visuals"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full aspect-[4/3] object-cover block"
                    />
                  ) : (
                    <div className="w-full aspect-[4/3] bg-gradient-to-br from-[#F3ECF9] via-[#FAF8F5] to-[#FDF6E2] p-8 flex flex-col items-center justify-center text-center">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-14 h-14 rounded-2xl bg-[#4A1D6B] text-[#F5B700] flex items-center justify-center">
                          <Mic className="w-7 h-7" />
                        </div>
                        <div className="w-14 h-14 rounded-2xl bg-[#F5B700] text-[#27103A] flex items-center justify-center">
                          <ReceiptIndianRupee className="w-7 h-7" />
                        </div>
                      </div>
                      <p className="text-lg font-bold text-[#4A1D6B]">{lc.heroTitle}</p>
                      <p className="mt-1 text-sm text-[#5C4E69]">{lc.heroTagline}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About Hisaab Bol */}
        <section id="about" className="py-14 sm:py-20 bg-white border-y border-[#E6DFEE]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Visual */}
              <div className="lg:col-span-5 order-2 lg:order-1">
                <div className="rounded-3xl overflow-hidden border border-[#E6DFEE] bg-[#FAF8F5]">
                  {!aboutImgFailed ? (
                    <img
                      src={aboutLedgerImg}
                      alt="Small-business counter showing a paper notebook beside smartphones with voice waves and a digital earnings and customer payment ledger"
                      referrerPolicy="no-referrer"
                      onError={() => setAboutImgFailed(true)}
                      className="w-full aspect-[4/3] object-cover block"
                    />
                  ) : (
                    <div className="w-full aspect-[4/3] bg-gradient-to-br from-[#FAF8F5] to-[#F3ECF9] flex flex-col items-center justify-center p-8 text-center">
                      <Wallet className="w-12 h-12 text-[#4A1D6B] mb-3" />
                      <p className="font-bold text-[#4A1D6B]">{lc.aboutTitle}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Copy */}
              <div className="lg:col-span-7 order-1 lg:order-2 space-y-4">
                <p className="text-sm font-bold text-[#4A1D6B]">{lc.aboutKicker}</p>
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1F122B] [text-wrap:balance]">
                  {lc.aboutTitle}
                </h2>

                <div className="space-y-4 text-base text-[#4B3F59] leading-relaxed pt-1">
                  {lc.aboutParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                  <p className="font-bold text-[#4A1D6B] text-lg pt-1">{lc.aboutClosing}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-14 sm:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-sm font-bold text-[#4A1D6B]">{lc.featuresKicker}</p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1F122B] [text-wrap:balance]">
                {lc.featuresTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Feature 1 */}
              <article className="rounded-3xl bg-white border border-[#E6DFEE] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-transform duration-200 hover:-translate-y-0.5">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#F4EEF9] text-[#4A1D6B] flex items-center justify-center">
                    <Mic className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-[#1F122B]">{lc.features[0].title}</h3>
                  <p className="text-base text-[#4B3F59] leading-relaxed">
                    {lc.features[0].description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F0EBF5] flex items-center justify-between gap-3 text-sm text-[#4A1D6B]">
                  <span className="font-medium truncate">{lc.features[0].footerText}</span>
                  <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                    <span className="w-1 h-3 rounded-full bg-[#4A1D6B]/40" />
                    <span className="w-1 h-5 rounded-full bg-[#4A1D6B]" />
                    <span className="w-1 h-4 rounded-full bg-[#F5B700]" />
                    <span className="w-1 h-6 rounded-full bg-[#4A1D6B]" />
                    <span className="w-1 h-3 rounded-full bg-[#4A1D6B]/40" />
                  </div>
                </div>
              </article>

              {/* Feature 2 */}
              <article className="rounded-3xl bg-white border border-[#E6DFEE] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-transform duration-200 hover:-translate-y-0.5">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#FDF6E2] text-[#734A00] flex items-center justify-center">
                    <Users className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-[#1F122B]">{lc.features[1].title}</h3>
                  <p className="text-base text-[#4B3F59] leading-relaxed">
                    {lc.features[1].description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F0EBF5] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[#14532D]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{lc.features[1].statuses[0]}</span>
                  </span>
                  <span className="text-[#CFC2DF]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#734A00]">{lc.features[1].statuses[1]}</span>
                  <span className="text-[#CFC2DF]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#991B1B]">{lc.features[1].statuses[2]}</span>
                </div>
              </article>

              {/* Feature 3 */}
              <article className="rounded-3xl bg-white border border-[#E6DFEE] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-transform duration-200 hover:-translate-y-0.5">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#F4EEF9] text-[#4A1D6B] flex items-center justify-center">
                    <BarChart3 className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-[#1F122B]">{lc.features[2].title}</h3>
                  <p className="text-base text-[#4B3F59] leading-relaxed">
                    {lc.features[2].description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F0EBF5] flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-medium text-[#5C4E69]">
                  <span>{lc.features[2].tags[0]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lc.features[2].tags[1]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lc.features[2].tags[2]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lc.features[2].tags[3]}</span>
                </div>
              </article>

              {/* Feature 4 */}
              <article className="rounded-3xl bg-white border border-[#E6DFEE] p-6 sm:p-7 flex flex-col justify-between gap-6 transition-transform duration-200 hover:-translate-y-0.5">
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#FDF6E2] text-[#734A00] flex items-center justify-center">
                    <LayoutDashboard className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold text-[#1F122B]">{lc.features[3].title}</h3>
                  <p className="text-base text-[#4B3F59] leading-relaxed">
                    {lc.features[3].description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F0EBF5] flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#4A1D6B]">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>{lc.features[3].footerText}</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-14 sm:py-20 bg-white border-y border-[#E6DFEE]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-sm font-bold text-[#4A1D6B]">{lc.howItWorksKicker}</p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1F122B] [text-wrap:balance]">
                {lc.howItWorksTitle}
              </h2>
            </div>

            <div className="relative">
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-10 left-12 right-12 h-px bg-[#DFD5EB]"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
                {lc.steps.map(({ step, title, description }, idx) => {
                  const Icon = STEP_ICONS[idx];
                  return (
                    <div
                      key={step}
                      className="rounded-3xl bg-[#FAF8F5] border border-[#E6DFEE] p-6 flex flex-col gap-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#4A1D6B] text-[#F5B700] flex items-center justify-center shrink-0">
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className="text-sm font-bold text-[#6A5B7A] tabular-nums">
                          {step}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="text-lg font-bold tracking-tight text-[#1F122B]">{title}</h3>
                        <p className="text-sm sm:text-base text-[#4B3F59] leading-relaxed">
                          {description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Who Can Use Hisaab Bol */}
        <section id="community" className="py-14 sm:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="max-w-2xl space-y-3">
              <p className="text-sm font-bold text-[#4A1D6B]">{lc.communityKicker}</p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#1F122B] [text-wrap:balance]">
                {lc.communityTitle}
              </h2>
              <p className="text-base sm:text-lg text-[#4B3F59] leading-relaxed">
                {lc.communitySubtitle}
              </p>
            </div>

            {/* Two Diverse Community Visual Panels */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-3xl overflow-hidden border border-[#E6DFEE] bg-white">
                {!shopsImgFailed ? (
                  <img
                    src={workShopsVendorsImg}
                    alt="Male grocery shopkeeper behind his counter and a local market vendor recording sales by speaking into a phone"
                    referrerPolicy="no-referrer"
                    onError={() => setShopsImgFailed(true)}
                    className="w-full aspect-[16/9] object-cover block"
                  />
                ) : (
                  <div className="w-full aspect-[16/9] bg-gradient-to-r from-[#F4EEF9] to-[#FDF6E2] flex items-center justify-center p-6 text-center">
                    <p className="font-bold text-[#4A1D6B]">{lc.communityTitle}</p>
                  </div>
                )}
              </div>

              <div className="rounded-3xl overflow-hidden border border-[#E6DFEE] bg-white">
                {!servicesImgFailed ? (
                  <img
                    src={workServicesEntrepreneursImg}
                    alt="Independent technician checking a payment received notification and a small-business entrepreneur tracking daily expenses while packing orders"
                    referrerPolicy="no-referrer"
                    onError={() => setServicesImgFailed(true)}
                    className="w-full aspect-[16/9] object-cover block"
                  />
                ) : (
                  <div className="w-full aspect-[16/9] bg-gradient-to-r from-[#FDF6E2] to-[#F4EEF9] flex items-center justify-center p-6 text-center">
                    <p className="font-bold text-[#4A1D6B]">{lc.communityTitle}</p>
                  </div>
                )}
              </div>
            </div>

            {/* 6 Diverse Work Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {lc.workTypes.map(({ title, description }, idx) => {
                const Icon = WORK_TYPE_ICONS[idx];
                return (
                  <div
                    key={title}
                    className="rounded-3xl bg-white border border-[#E6DFEE] p-6 space-y-3"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-[#F4EEF9] text-[#4A1D6B] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-[#1F122B]">{title}</h3>
                    <p className="text-sm sm:text-base text-[#4B3F59] leading-relaxed">
                      {description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Final Call to Action */}
        <section className="pb-16 sm:pb-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="rounded-3xl bg-[#4A1D6B] text-white px-6 py-12 sm:px-12 sm:py-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight [text-wrap:balance]">
                  {lc.ctaTitle}
                </h2>
                <p className="text-base sm:text-lg text-[#EADCF8] leading-relaxed">
                  {lc.ctaSubtitle}
                </p>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={onOpenSignUp}
                  className="min-h-[54px] px-7 py-3.5 rounded-2xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] font-bold text-base sm:text-lg inline-flex items-center gap-2 shadow-sm transition-all active:scale-[0.99] whitespace-nowrap cursor-pointer"
                >
                  <span>{lc.ctaBtn}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#E6DFEE] py-10 sm:py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#F0EBF5]">
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-2.5">
                <BrandMark size={32} />
                <div>
                  <p className="text-lg font-bold text-[#4A1D6B]">{t.appName}</p>
                  <p className="text-xs font-semibold text-[#5C4E69]">{lc.heroTagline}</p>
                </div>
              </div>
              <p className="text-sm text-[#4B3F59] leading-relaxed max-w-md">{lc.footerDesc}</p>
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <p className="text-sm font-bold text-[#1F122B]">{lc.footerExploreTitle}</p>
              <ul className="space-y-2 text-sm text-[#5C4E69]">
                <li>
                  <a
                    href="#about"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('about');
                    }}
                    className="hover:text-[#4A1D6B] hover:underline"
                  >
                    {lc.navAbout}
                  </a>
                </li>
                <li>
                  <a
                    href="#features"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('features');
                    }}
                    className="hover:text-[#4A1D6B] hover:underline"
                  >
                    {lc.navFeatures}
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('how-it-works');
                    }}
                    className="hover:text-[#4A1D6B] hover:underline"
                  >
                    {lc.navHowItWorks}
                  </a>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2.5">
              <p className="text-sm font-bold text-[#1F122B]">{lc.footerAccountTitle}</p>
              <ul className="space-y-2 text-sm text-[#5C4E69]">
                <li>
                  <button
                    type="button"
                    onClick={onOpenLogin}
                    className="hover:text-[#4A1D6B] hover:underline cursor-pointer"
                  >
                    {lc.loginBtn}
                  </button>
                  <span className="mx-2 text-[#CFC2DF]" aria-hidden="true">
                    /
                  </span>
                  <button
                    type="button"
                    onClick={onOpenSignUp}
                    className="hover:text-[#4A1D6B] hover:underline cursor-pointer"
                  >
                    {lc.signUpBtn}
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLangPickerOpen(true)}
                    className="hover:text-[#4A1D6B] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {lc.chooseLanguageShort}: {selectedOption.nativeName}
                    </span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setPrivacyModalOpen(true)}
                    className="hover:text-[#4A1D6B] hover:underline cursor-pointer"
                  >
                    {lc.privacyPolicyBtn}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#6A5B7A]">
            <p>
              {t.appName} – {lc.heroTagline}
            </p>
            <p>{lc.footerBottomNote}</p>
          </div>
        </div>
      </footer>

      {/* Language Selector Modal (All 11 Supported Languages) */}
      {langPickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="landing-lang-title"
          className="fixed inset-0 z-50 bg-[#1F122B]/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLangPickerOpen(false)}
        >
          <div
            className="w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-3xl bg-white border border-[#E6DFEE] p-5 sm:p-7 shadow-lg space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[#4A1D6B]">
                  <Globe className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <h2 id="landing-lang-title" className="text-xl font-bold text-[#1F122B]">
                    {t.chooseLanguageLabel}
                  </h2>
                </div>
                {language !== 'en' && (
                  <p className="text-xs font-medium text-[#5C4E69]">Choose Your Language</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setLangPickerOpen(false)}
                aria-label={lc.closeBtn}
                className="min-h-[40px] min-w-[40px] rounded-xl border border-[#E6DFEE] flex items-center justify-center text-[#5C4E69] hover:text-[#1F122B] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {LANGUAGE_OPTIONS.map((option) => {
                const isSelected = option.code === language;
                return (
                  <button
                    key={option.code}
                    type="button"
                    onClick={() => handleChooseLanguage(option.code)}
                    aria-pressed={isSelected}
                    className={`min-h-[60px] text-left px-4 py-2.5 rounded-2xl border transition-all flex items-center justify-between gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A1D6B] cursor-pointer ${
                      isSelected
                        ? 'bg-[#4A1D6B] text-white border-[#4A1D6B] shadow-xs'
                        : 'bg-[#FAF8F5] text-[#1F122B] border-[#DFD5EB] hover:border-[#4A1D6B] hover:bg-[#F5F0FA]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-base font-bold leading-snug truncate">
                        {option.nativeName}
                      </div>
                      <div
                        className={`text-xs mt-0.5 flex items-center gap-1.5 ${
                          isSelected ? 'text-[#EADCF8]' : 'text-[#6A5B7A]'
                        }`}
                      >
                        <span>{option.englishName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{option.speechLocale}</span>
                      </div>
                    </div>

                    {isSelected && (
                      <span className="w-6 h-6 rounded-full bg-[#F5B700] text-[#27103A] flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5 stroke-[2.75]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Honest voice & speech capability indicator */}
            <div className="rounded-2xl bg-[#FAF8F5] border border-[#EBE5F2] p-3.5 space-y-2 text-xs sm:text-sm text-[#4B3F59]">
              <p className="font-medium text-[#1F122B]">{t.languageCapabilityNote}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#14532D]">
                  <Mic className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.sttStatusReady}</span>
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    hasMatchingVoice ? 'text-[#14532D]' : 'text-[#734A00]'
                  }`}
                >
                  {hasMatchingVoice ? (
                    <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <VolumeX className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{hasMatchingVoice ? t.ttsStatusAvailable : t.ttsStatusUnavailable}</span>
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setLangPickerOpen(false)}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#F5B700] hover:bg-[#E0A600] text-[#27103A] text-sm font-bold cursor-pointer"
              >
                {lc.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Policy Modal */}
      {privacyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-modal-title"
          className="fixed inset-0 z-50 bg-[#1F122B]/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPrivacyModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white border border-[#E6DFEE] p-6 sm:p-7 shadow-lg space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#F4EEF9] text-[#4A1D6B] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h2 id="privacy-modal-title" className="text-xl font-bold text-[#1F122B]">
                  {lc.privacyModalTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(false)}
                aria-label={lc.closeBtn}
                className="min-h-[40px] min-w-[40px] rounded-xl border border-[#E6DFEE] flex items-center justify-center text-[#5C4E69] hover:text-[#1F122B] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-[#4B3F59] leading-relaxed">
              {lc.privacyPoints.map((pt) => (
                <p key={pt.heading}>
                  <strong>{pt.heading}:</strong> {pt.body}
                </p>
              ))}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setPrivacyModalOpen(false)}
                className="min-h-[44px] px-5 py-2 rounded-xl bg-[#4A1D6B] hover:bg-[#3B1557] text-white text-sm font-bold cursor-pointer"
              >
                {lc.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
