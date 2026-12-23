import { AnnouncementBar } from '../components/layout/AnnouncementBar'
import { Header } from '../components/layout/Header'
import { Footer } from '../components/layout/Footer'
import { Hero } from '../components/landing/Hero'
import { BrandStrip } from '../components/landing/BrandStrip'
import { BestSellers } from '../components/landing/BestSellers'
import { Collections } from '../components/landing/Collections'
import { Spotlight } from '../components/landing/Spotlight'
import { PromoBanners } from '../components/landing/PromoBanners'
import { Reviews } from '../components/landing/Reviews'
import { Values } from '../components/landing/Values'

export default function LandingPage() {
  return (
    <>
      <AnnouncementBar />
      <Header />
      <main>
        <Hero />
        <BrandStrip />
        <BestSellers />
        <Collections />
        <Spotlight />
        <PromoBanners />
        <Reviews />
        <Values />
      </main>
      <Footer />
    </>
  )
}
