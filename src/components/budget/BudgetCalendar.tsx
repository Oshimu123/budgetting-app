"use client"

import { useMemo } from "react"
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameDay, getDay } from "date-fns"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface DailySpending {
  date: string
  amount: number
}

interface BudgetCalendarProps {
  currentDate: Date
  onMonthChange: (date: Date) => void
  dailySpending: DailySpending[]
  totalDailyBudget: number // Total monthly budget / days in month
}

export interface SubscriptionEvent {
  date: string
  name: string
  amount: number
  status?: 'pending' | 'paid'
}

interface BudgetCalendarProps {
  currentDate: Date
  onMonthChange: (date: Date) => void
  dailySpending: DailySpending[]
  totalDailyBudget: number // Total monthly budget / days in month
  subscriptions?: SubscriptionEvent[]
}

export function BudgetCalendar({ 
  currentDate, 
  onMonthChange, 
  dailySpending, 
  totalDailyBudget,
  subscriptions = []
}: BudgetCalendarProps) {
  
  const daysInMonth = useMemo(() => {
    const start = startOfMonth(currentDate)
    const end = endOfMonth(currentDate)
    return eachDayOfInterval({ start, end })
  }, [currentDate])

  const startPadding = useMemo(() => {
    return Array(getDay(startOfMonth(currentDate))).fill(null)
  }, [currentDate])

  const nextMonth = () => {
    onMonthChange(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  const prevMonth = () => {
    onMonthChange(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-base font-semibold">
          Spending Calendar
        </CardTitle>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="icon" onClick={prevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div className="w-[100px] text-center font-medium">
            {format(currentDate, 'MMMM yyyy')}
          </div>
          <Button variant="outline" size="icon" onClick={nextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground mb-2">
          <div>Xu</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div>
        </div>
        <div className="grid grid-cols-7 gap-1">
            {startPadding.map((_, i) => (
                <div key={`pad-${i}`} className="h-20" />
            ))}
            {daysInMonth.map((day) => {
                const spending = dailySpending.find(d => isSameDay(new Date(d.date), day))
                const amount = spending?.amount || 0
                const isOverDaily = amount > totalDailyBudget
                const isToday = isSameDay(day, new Date())
                
                const daysSubs = subscriptions.filter(s => isSameDay(new Date(s.date), day));

                return (
                    <div
                        key={day.toISOString()}
                        className={cn(
                            "h-24 rounded-md border p-2 flex flex-col justify-between transition-colors relative",
                            isToday && "ring-2 ring-primary ring-offset-2",
                            amount > 0 && isOverDaily ? "bg-red-50 dark:bg-red-950/20" : "bg-card",
                            amount > 0 && !isOverDaily ? "bg-green-50 dark:bg-green-950/20" : ""
                        )}
                    >
                        <div className="flex justify-between items-start">
                            <div className="text-xs font-medium text-muted-foreground">
                                {format(day, 'd')}
                            </div>
                            {/* Subscription Dots */}
                            {daysSubs.length > 0 && (
                                <div className="flex -space-x-1">
                                    {daysSubs.map((sub, idx) => (
                                        <div 
                                            key={`${sub.name}-${idx}`}
                                            className="w-2 h-2 rounded-full bg-blue-500 border border-background"
                                            title={`${sub.name} - €${sub.amount} - ${sub.status || 'Pending'}`}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                        
                        <div className="mt-auto">
                            {amount > 0 && (
                                <div className={cn(
                                    "text-xs font-bold truncate",
                                    isOverDaily ? "text-red-500" : "text-green-600"
                                )}>
                                    ${amount.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                </div>
                            )}
                            
                            {/* Optional: Show first subscription name if space allows or just rely on dots */}
                        </div>
                    </div>
                )
            })}
        </div>
      </CardContent>
    </Card>
  )
}
