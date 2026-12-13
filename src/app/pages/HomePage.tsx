import { AboutSection } from '@/app/sections/AboutSection'
import { HeroSection } from '@/app/sections/HeroSection'
import { StackStrip } from '@/app/sections/StackStrip'
import { ContactSection } from '@/contact/presentation/ContactSection'
import { ProjectsSection } from '@/portfolio/presentation/ProjectsSection'
import { ServicesSection } from '@/portfolio/presentation/ServicesSection'

/** Página de inicio. La navegación y el pie viven en SiteLayout. */
export function HomePage() {
  return (
    <>
      <HeroSection />
      <StackStrip />
      <ServicesSection />
      <ProjectsSection />
      <AboutSection />
      <ContactSection />
    </>
  )
}
