"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertCircle,
  IndianRupee,
  CheckCircle2,
  Clock,
  MessageSquare,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { format, isPast } from "date-fns";

const feeStatusConfig = {
  PAID: { label: "Paid", color: "bg-chart-3/15 text-chart-3 border-chart-3/30", icon: CheckCircle2 },
  PENDING: { label: "Pending", color: "bg-chart-4/15 text-chart-4 border-chart-4/30", icon: Clock },
  OVERDUE: { label: "Overdue", color: "bg-destructive/15 text-destructive border-destructive/30", icon: AlertCircle },
  WAIVED: { label: "Waived", color: "bg-muted text-muted-foreground", icon: CheckCircle2 },
};

export default function FeesPage() {
  const queryClient = useQueryClient();
  const [payDialog, setPayDialog] = useState<any>(null);
  const [payForm, setPayForm] = useState({ amount: "", method: "UPI", reference: "" });

  const { data: overdue = [], isLoading } = useQuery({
    queryKey: ["fees", "overdue"],
    queryFn: async () => (await api.get("/fees/overdue")).data,
    refetchInterval: 1000 * 60 * 5,
  });

  const payMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      api.patch(`/fees/${id}/pay`, { amount: Number(data.amount), paymentMethod: data.method, reference: data.reference }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["fees"] });
      toast.success("Payment recorded!");
      setPayDialog(null);
      setPayForm({ amount: "", method: "UPI", reference: "" });
    },
    onError: (e: any) => toast.error(e.response?.data?.message || "Failed to record payment"),
  });

  const totalOverdue = overdue.reduce(
    (acc: number, fee: any) => acc + (fee.amountDue + fee.lateFeeAmount - fee.amountPaid),
    0
  );

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold">Fee Management</h1>
        <p className="text-sm text-muted-foreground">Track and collect student fees</p>
      </div>

      {/* Summary banner */}
      {!isLoading && overdue.length > 0 && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-destructive shrink-0" />
            <div>
              <p className="text-sm font-semibold text-destructive">
                {overdue.length} overdue fees — ₹{totalOverdue.toLocaleString("en-IN")} pending
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                WhatsApp reminders are being sent automatically
              </p>
            </div>
            <div className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
              <MessageSquare className="w-3.5 h-3.5" />
              Auto-reminders on
            </div>
          </CardContent>
        </Card>
      )}

      {/* Fee List */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Outstanding Fees
        </h2>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
          </div>
        ) : overdue.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground">
            <CheckCircle2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="font-medium">All fees are up to date!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {overdue.map((fee: any) => {
              const cfg = feeStatusConfig[fee.status as keyof typeof feeStatusConfig] || feeStatusConfig.PENDING;
              const Icon = cfg.icon;
              const outstanding = fee.amountDue + fee.lateFeeAmount - fee.amountPaid;
              const daysOverdue = fee.dueDate
                ? Math.max(0, Math.floor((Date.now() - new Date(fee.dueDate).getTime()) / 86400000))
                : 0;

              return (
                <Card key={fee.id} className={cn("border-border/60", fee.status === "OVERDUE" && "border-destructive/20")}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <p className="text-sm font-semibold">
                            {fee.student.firstName} {fee.student.lastName || ""}
                          </p>
                          <Badge variant="outline" className={cn("text-[10px]", cfg.color)}>
                            <Icon className="w-2.5 h-2.5 mr-1" />
                            {cfg.label}
                          </Badge>
                          {daysOverdue > 0 && (
                            <Badge variant="destructive" className="text-[10px]">
                              {daysOverdue}d late
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Due: {format(new Date(fee.dueDate), "dd MMM yyyy")}
                          {fee.lateFeeAmount > 0 && (
                            <span className="text-destructive ml-2">+₹{fee.lateFeeAmount} late fee</span>
                          )}
                        </p>
                        <div className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground">
                          <a href={`tel:${fee.student.parentPhone || fee.student.phone}`} className="text-primary hover:underline flex items-center gap-1">
                            📞 {fee.student.parentPhone || fee.student.phone}
                          </a>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-lg font-bold text-foreground flex items-center justify-end gap-0.5">
                          <IndianRupee className="w-4 h-4" />
                          {outstanding.toLocaleString("en-IN")}
                        </p>
                        <Button
                          size="sm"
                          className="mt-2 h-7 text-xs"
                          onClick={() => { setPayDialog(fee); setPayForm({ amount: String(outstanding), method: "UPI", reference: "" }); }}
                        >
                          Mark Paid
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Pay Dialog */}
      <Dialog open={!!payDialog} onOpenChange={() => setPayDialog(null)}>
        <DialogContent className="max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              Record a fee payment to mark this student&apos;s fee as collected.
            </DialogDescription>
          </DialogHeader>
          {payDialog && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Student: <span className="font-medium text-foreground">{payDialog.student.firstName}</span>
              </p>
              <div className="space-y-2">
                <Label>Amount (₹) *</Label>
                <Input
                  type="number"
                  value={payForm.amount}
                  onChange={(e) => setPayForm((f) => ({ ...f, amount: e.target.value }))}
                  placeholder="1500"
                />
              </div>
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={payForm.method}
                  onChange={(e) => setPayForm((f) => ({ ...f, method: e.target.value }))}
                >
                  <option>UPI</option>
                  <option>Cash</option>
                  <option>Bank Transfer</option>
                  <option>Cheque</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Reference / Transaction ID</Label>
                <Input
                  value={payForm.reference}
                  onChange={(e) => setPayForm((f) => ({ ...f, reference: e.target.value }))}
                  placeholder="UPI ref or receipt number"
                />
              </div>
              <Button
                className="w-full"
                disabled={!payForm.amount || payMutation.isPending}
                onClick={() => payMutation.mutate({ id: payDialog.id, data: payForm })}
              >
                {payMutation.isPending ? "Recording..." : "Confirm Payment"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
