import { FREE_SHIPPING_FROM } from '../../lib/shipping'

export function AnnouncementBar() {
  return (
    <div className="bg-sand px-4 py-[10px] text-center text-[13px] font-medium tracking-[0.02em] text-ink">
      Free delivery across Malaysia on orders of RM {FREE_SHIPPING_FROM} or more · 100% authentic
      fragrances
    </div>
  )
}
