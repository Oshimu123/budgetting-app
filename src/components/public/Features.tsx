import { 
  PiggyBank, 
  TrendingUp, 
  Shield, 
  Smartphone, 
  Target, 
  CreditCard,
  Bot,
  Lock
} from 'lucide-react'

const features = [
  {
    name: 'Smart Budgeting',
    description: 'Create budgets that work for you with intelligent category tracking and rollover capabilities.',
    icon: PiggyBank,
    color: 'bg-emerald-500',
  },
  {
    name: 'Investment Tracking',
    description: 'Monitor your portfolio performance with real-time market data and insights.',
    icon: TrendingUp,
    color: 'bg-blue-500',
  },
  {
    name: 'Bank-Level Security',
    description: 'Your data is protected with AES-256 encryption and zero-knowledge architecture.',
    icon: Shield,
    color: 'bg-purple-500',
  },
  {
    name: 'Mobile First',
    description: 'Access your finances anywhere with our responsive design optimized for all devices.',
    icon: Smartphone,
    color: 'bg-orange-500',
  },
  {
    name: 'Goal Tracking',
    description: 'Set savings goals and watch your progress with visual milestones and celebrations.',
    icon: Target,
    color: 'bg-pink-500',
  },
  {
    name: 'Subscription Management',
    description: 'Never forget a payment. Track all your subscriptions and get alerts before renewals.',
    icon: CreditCard,
    color: 'bg-cyan-500',
  },
  {
    name: 'AI Insights',
    description: 'Get personalized recommendations powered by AI to optimize your spending.',
    icon: Bot,
    color: 'bg-amber-500',
  },
  {
    name: 'Secure Vault',
    description: 'Store sensitive documents with client-side encryption. We never see your data.',
    icon: Lock,
    color: 'bg-red-500',
  },
]

export default function Features() {
  return (
    <section id="features" className="py-20 lg:py-28 bg-white dark:bg-gray-900">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
            Everything you need to
            <span className="block text-emerald-600">master your money</span>
          </h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-300">
            Powerful features designed to help you track, save, and grow your wealth with confidence.
          </p>
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <div
                key={feature.name}
                className="group relative p-6 bg-gray-50 dark:bg-gray-800 rounded-2xl hover:bg-white dark:hover:bg-gray-750 hover:shadow-xl transition-all duration-300"
              >
                {/* Icon */}
                <div className={`inline-flex p-3 rounded-xl ${feature.color} text-white mb-4`}>
                  <Icon className="h-6 w-6" />
                </div>

                {/* Content */}
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>

                {/* Hover indicator */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-b-2xl transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
