"use client"

import { useState } from "react"
import { Sparkles, Lightbulb } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

export function AIInsightsWidget() {
  const [isLoading, setIsLoading] = useState(false)
  const [insight, setInsight] = useState<{ pattern: string, tip: string } | null>(null)

  const generateInsight = async () => {
    setIsLoading(true)
    // Simulate AI call
    setTimeout(() => {
        setInsight({
            pattern: "Weekend Overspending",
            tip: "You spend 40% more on weekends. Try setting a specific weekend budget."
        })
        setIsLoading(false)
    }, 2000)
  }

  return (
    <Card className="relative overflow-hidden border-indigo-500/20">
      <div className="absolute top-0 right-0 p-3 opacity-10">
        <Sparkles className="h-24 w-24" />
      </div>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-indigo-500" />
          AI Budget Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait">
            {!insight && !isLoading && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center py-6"
                >
                    <p className="text-muted-foreground mb-4">
                        Get personalized insights based on your spending habits.
                    </p>
                    <Button onClick={generateInsight} className="bg-indigo-600 hover:bg-indigo-700">
                        <Sparkles className="mr-2 h-4 w-4" />
                        Analyze My Spending
                    </Button>
                </motion.div>
            )}

            {isLoading && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-3"
                >
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-[80%]" />
                    <Skeleton className="h-20 w-full rounded-md" />
                </motion.div>
            )}

            {insight && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                >
                    <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950/30 p-4 border border-indigo-100 dark:border-indigo-900">
                        <h4 className="font-semibold text-indigo-900 dark:text-indigo-100 flex items-center gap-2 mb-2">
                            <Lightbulb className="h-4 w-4" />
                            Detected Pattern
                        </h4>
                        <p className="text-sm text-indigo-800 dark:text-indigo-200">
                            {insight.pattern}
                        </p>
                    </div>
                    <div className="p-4 bg-card border rounded-lg">
                        <h4 className="font-medium mb-1">Actionable Tip</h4>
                        <p className="text-sm text-muted-foreground">
                            {insight.tip}
                        </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setInsight(null)} className="w-full text-xs">
                        Refresh Analysis
                    </Button>
                </motion.div>
            )}
        </AnimatePresence>
      </CardContent>
    </Card>
  )
}
