'use client'

import { calculatePasswordStrength } from '@/lib/validations/auth'
import { Check, X } from 'lucide-react'

interface PasswordStrengthMeterProps {
  password: string
}

export default function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const { score, label, color, requirements } = calculatePasswordStrength(password)

  return (
    <div className="mt-2 space-y-2">
      {/* Strength bar */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${color}`}
            style={{ width: `${score}%` }}
          />
        </div>
        <span className={`text-xs font-medium ${
          label === 'Weak' ? 'text-red-500' :
          label === 'Fair' ? 'text-orange-500' :
          label === 'Good' ? 'text-yellow-600' :
          'text-green-500'
        }`}>
          {label}
        </span>
      </div>

      {/* Requirements checklist */}
      <div className="grid grid-cols-2 gap-1">
        {requirements.map((req, index) => (
          <div
            key={index}
            className={`flex items-center gap-1.5 text-xs ${
              req.met ? 'text-green-600' : 'text-muted-foreground'
            }`}
          >
            {req.met ? (
              <Check className="h-3 w-3" />
            ) : (
              <X className="h-3 w-3" />
            )}
            <span>{req.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
