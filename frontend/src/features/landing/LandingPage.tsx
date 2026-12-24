import { Hero } from './Hero'
import { BrandStrip } from './BrandStrip'
import { BestSellers } from './BestSellers'
import { Collections } from './Collections'
import { Spotlight } from './Spotlight'
import { PromoBanners } from './PromoBanners'
import { Reviews } from './Reviews'
import { Values } from './Values'

export default function LandingPage() {
  return (
    <>
      <Hero />
      <BrandStrip />
      <BestSellers />
      <Collections />
      <Spotlight />
      <PromoBanners />
      <Reviews />
      <Values />
    </>
  )
}
