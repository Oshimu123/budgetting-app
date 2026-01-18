import { CheckCircle2, Users, Shield, Award } from 'lucide-react'

const stats = [
  { label: 'Active Users', value: '50,000+' },
  { label: 'Transactions Tracked', value: '10M+' },
  { label: 'Money Saved', value: '$5M+' },
  { label: 'Uptime', value: '99.9%' },
]

const values = [
  {
    icon: Users,
    title: 'User First',
    description: 'Every decision we make starts with how it will benefit our users.',
  },
  {
    icon: Shield,
    title: 'Security Always',
    description: 'Your financial data is protected with bank-level encryption.',
  },
  {
    icon: Award,
    title: 'Excellence',
    description: "We're committed to building the best personal finance tool.",
  },
]

export default function AboutPage() {
  return (
    <div className="pt-24">
      {/* Hero */}
      <section className="py-16 lg:py-24 bg-gradient-to-b from-emerald-50 to-white dark:from-gray-900 dark:to-gray-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-6">
              Building the future of
              <span className="block text-emerald-600">personal finance</span>
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              We believe everyone deserves the tools to achieve financial freedom. 
              Our mission is to make personal finance simple, secure, and accessible.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-white dark:bg-gray-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-emerald-600 mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="py-16 lg:py-24 bg-gray-50 dark:bg-gray-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
                Our Story
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <p>
                  FinanceApp was born from a simple frustration: existing budgeting tools 
                  were either too complex or lacked the features needed to truly manage 
                  modern finances.
                </p>
                <p>
                  We set out to build something different—a platform that combines powerful 
                  financial tools with an intuitive interface, all protected by 
                  bank-level security.
                </p>
                <p>
                  Today, we help thousands of users track their spending, reach their 
                  savings goals, and make smarter financial decisions every day.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-8">
                <div className="h-full w-full rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="text-6xl font-bold mb-2">2024</div>
                    <div className="text-xl">Founded</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 lg:py-24 bg-white dark:bg-gray-900">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Our Values
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {values.map((value) => {
              const Icon = value.icon
              return (
                <div key={value.title} className="text-center p-6">
                  <div className="inline-flex p-4 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 mb-4">
                    <Icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    {value.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    {value.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
