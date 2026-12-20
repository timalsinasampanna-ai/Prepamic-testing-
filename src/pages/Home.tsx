import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Hero } from '../components/Hero';
import { Categories } from '../components/Categories';
import { WhyPrepamic } from '../components/WhyPrepamic';
import { LearningBenefits } from '../components/LearningBenefits';
import { StudentExperience } from '../components/StudentExperience';
import { CTASection } from '../components/CTASection';
import { Footer } from '../components/Footer';
import type { CategoryItem } from '../data/homepageData';

const SECTION_IDS = ['home', 'categories', 'about', 'features', 'contact'];

export function Home() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState<string>('home');

  useEffect(() => {
    const handleScroll = () => {
      const scrollMarker = window.scrollY + 140;
      let current = 'home';

      for (const id of SECTION_IDS) {
        const element = document.getElementById(id);
        if (element && element.offsetTop <= scrollMarker) {
          current = id;
        }
      }

      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        current = 'contact';
      }

      setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavigate = useCallback((href: string) => {
    const targetId = href.replace('#', '');
    if (targetId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setActiveSection('home');
      return;
    }

    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSection(targetId);
    }
  }, []);

  const handleOpenAuthPreview = useCallback(
    (_mode: 'login' | 'signup') => {
      navigate('/student/dashboard');
    },
    [navigate]
  );

  const handleStartPracticing = useCallback(() => {
    navigate('/student/dashboard');
  }, [navigate]);

  const handleSelectCategory = useCallback(
    (category: CategoryItem) => {
      navigate(`/student/categories/${category.id}/subjects`);
    },
    [navigate]
  );

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-white text-[#171426]">
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onOpenAuthPreview={handleOpenAuthPreview}
      />

      <main>
        <Hero
          onStartPracticing={handleStartPracticing}
          onExploreCategories={() => handleNavigate('#categories')}
        />
        <Categories onSelectCategory={handleSelectCategory} />
        <WhyPrepamic />
        <LearningBenefits />
        <StudentExperience />
        <CTASection onGetStarted={() => handleOpenAuthPreview('signup')} />
      </main>

      <Footer
        onNavigate={handleNavigate}
        onSelectCategory={handleSelectCategory}
      />
    </div>
  );
}
