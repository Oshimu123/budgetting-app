"use client"

import { useState, useEffect } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { budgetService } from "@/services/budgetService"
import { CreateBudgetInput, BudgetPeriod } from "@/types/budget"
import { createClient } from "@/utils/supabase/client"

const supabase = createClient()

const createBudgetSchema = z.object({
  category_id: z.string().min(1, "Category is required"),
  amount: z.coerce.number().min(0.01, "Amount must be greater than 0"),
  period: z.enum(["weekly", "monthly", "yearly"] as [string, ...string[]]),
  rollover_enabled: z.boolean().default(false),
  alert_threshold: z.number().min(50).max(100),
  notify_email: z.boolean().default(false),
  notify_push: z.boolean().default(false),
  notify_in_app: z.boolean().default(true),
})

type CreateBudgetFormValues = z.infer<typeof createBudgetSchema>

interface CreateBudgetModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateBudgetModal({ open, onOpenChange }: CreateBudgetModalProps) {
  const [categories, setCategories] = useState<any[]>([])
  const queryClient = useQueryClient()

  const { control, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<CreateBudgetFormValues>({
    resolver: zodResolver(createBudgetSchema) as any,
    defaultValues: {
      amount: 0,
      period: "monthly",
      rollover_enabled: false,
      alert_threshold: 80,
      notify_email: false,
      notify_push: false,
      notify_in_app: true,
    },
  })

  // Fetch categories using Supabase directly to avoid circular dependency or service complexity for now
  // Ideally this should use a useCategories hook if available
  useEffect(() => {
    async function fetchCategories() {
      const { data } = await supabase.from('categories').select('*').order('name')
      if (data) setCategories(data)
    }
    if (open) fetchCategories()
  }, [open])

  const createBudgetMutation = useMutation({
    mutationFn: (data: CreateBudgetInput) => budgetService.createBudget(data),
    onSuccess: () => {
      toast.success("Budget created successfully")
      queryClient.invalidateQueries({ queryKey: ['budgets'] })
      onOpenChange(false)
      reset()
    },
    onError: (error) => {
      toast.error(`Failed to create budget: ${error.message}`)
    },
  })

  const onSubmit = (data: CreateBudgetFormValues) => {
    createBudgetMutation.mutate({
      ...data,
      amount: Number(data.amount),
      period: data.period as BudgetPeriod,
    })
  }

  const alertThreshold = watch("alert_threshold")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Budget</DialogTitle>
          <DialogDescription>
            Set spending limits for your categories.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Controller
                control={control}
                name="category_id"
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: cat.color }} 
                            />
                            {cat.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.category_id && (
                <p className="text-sm text-destructive">{errors.category_id.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Amount</Label>
                <Input 
                  type="number" 
                  step="0.01" 
                  {...control.register("amount")} 
                />
                {errors.amount && (
                  <p className="text-sm text-destructive">{errors.amount.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Period</Label>
                <Controller
                  control={control}
                  name="period"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="yearly">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-4">
              <div className="space-y-0.5">
                <Label className="text-base">Rollover Unused Funds</Label>
                <p className="text-sm text-muted-foreground">
                  Unused funds add to next month (max 50% of budget)
                </p>
              </div>
              <Controller
                control={control}
                name="rollover_enabled"
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>

            <div className="space-y-4 rounded-lg border p-4">
              <div className="flex items-center justify-between">
                <Label className="text-base">Alert Threshold</Label>
                <span className="text-sm font-medium">{alertThreshold}%</span>
              </div>
              <Controller
                control={control}
                name="alert_threshold"
                render={({ field }) => (
                  <Slider
                    value={[field.value]}
                    onValueChange={(vals) => field.onChange(vals[0])}
                    min={50}
                    max={100}
                    step={5}
                  />
                )}
              />
              <p className="text-xs text-muted-foreground">
                We'll notify you when you reach this % of your budget.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Notifications</Label>
              <div className="flex gap-4">
                <div className="flex items-center space-x-2">
                  <Controller
                    control={control}
                    name="notify_in_app"
                    render={({ field }) => (
                      <Checkbox 
                        checked={field.value} 
                        onCheckedChange={field.onChange}
                        id="notify_in_app"
                      />
                    )}
                  />
                  <Label htmlFor="notify_in_app" className="font-normal">In-App</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Controller
                    control={control}
                    name="notify_email"
                    render={({ field }) => (
                      <Checkbox 
                        checked={field.value} 
                        onCheckedChange={field.onChange}
                        id="notify_email"
                      />
                    )}
                  />
                  <Label htmlFor="notify_email" className="font-normal">Email</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Controller
                    control={control}
                    name="notify_push"
                    render={({ field }) => (
                      <Checkbox 
                        checked={field.value} 
                        onCheckedChange={field.onChange}
                        id="notify_push"
                      />
                    )}
                  />
                  <Label htmlFor="notify_push" className="font-normal">Push</Label>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={createBudgetMutation.isPending}>
              {createBudgetMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Create Budget
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
