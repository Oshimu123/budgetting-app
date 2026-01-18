"use client"

import { useMemo } from "react"
import { motion } from "framer-motion"
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"
import { AlertCircle, ArrowRight, TrendingUp } from "lucide-react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BudgetStatus } from "@/types/budget"
import { cn } from "@/lib/utils"

interface BudgetCardProps {
  budget: BudgetStatus
  onClick?: () => void
}

export function BudgetCard({ budget, onClick }: BudgetCardProps) {
  const {
    category_name,
    category_color,
    total_budget,
    spent,
    percentage,
    remaining
  } = budget

  const color = useMemo(() => {
    if (percentage >= 100) return "#ef4444" // red-500
    if (percentage >= 90) return "#f97316" // orange-500
    if (percentage >= 70) return "#eab308" // yellow-500
    return "#22c55e" // green-500
  }, [percentage])

  const data = [
    { name: "Spent", value: spent > total_budget ? total_budget : spent }, // Cap visual at 100% for the main segment
    { name: "Remaining", value: Math.max(0, total_budget - spent) },
  ]

  // If over budget, we might want a different visual, but keeping it simple: full circle filled
  const isOverBudget = percentage > 100

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <Card className="cursor-pointer overflow-hidden relative" onClick={onClick}>
        <div 
            className="absolute top-0 left-0 w-1 h-full" 
            style={{ backgroundColor: category_color }} 
        />
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 pl-6">
          <CardTitle className="text-sm font-medium">
            {category_name}
          </CardTitle>
          {isOverBudget && (
            <AlertCircle className="h-4 w-4 text-destructive animate-pulse" />
          )}
        </CardHeader>
        <CardContent className="pl-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-2xl font-bold">
                ${spent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-muted-foreground">
                of ${total_budget.toLocaleString()}
              </p>
            </div>
            <div className="h-[80px] w-[80px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    innerRadius={25}
                    outerRadius={35}
                    startAngle={90}
                    endAngle={-270}
                    dataKey="value"
                    stroke="none"
                  >
                    <Cell fill={color} />
                    <Cell fill="hsl(var(--muted))" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="mt-4 flex items-center justify-between text-xs">
            <div className={cn(
              "font-medium",
              isOverBudget ? "text-destructive" : "text-muted-foreground"
            )}>
              {isOverBudget ? (
                <span>Over by ${Math.abs(remaining).toLocaleString()}</span>
              ) : (
                <span>${remaining.toLocaleString()} left</span>
              )}
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              {percentage.toFixed(0)}%
              {percentage > 0 && <TrendingUp className="h-3 w-3" />}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
