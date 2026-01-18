import Hero from '@/components/public/Hero'
import Features from '@/components/public/Features'
import Link from 'next/link'
import { ArrowRight, CheckCircle2 } from 'lucide-react'

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Features />
      
      {/* CTA Section */}
      <section className="py-20 lg:py-28 bg-gradient-to-br from-emerald-600 to-teal-700 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6">
            Ready to take control?
          </h2>
          <p className="text-lg text-white/90 max-w-2xl mx-auto mb-10">
            Join thousands of users who have transformed their financial habits. 
            Start your journey to financial freedom today.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Link
              href="/register"
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-4 text-lg font-semibold text-emerald-600 shadow-xl hover:bg-gray-50 transition-all duration-200"
            >
              Get started free
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-white/90">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-300" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-300" />
              <span>Free forever plan</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-300" />
              <span>Cancel anytime</span>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
