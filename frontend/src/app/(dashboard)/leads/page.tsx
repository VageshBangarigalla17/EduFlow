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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Plus,
  Phone,
  Calendar,
  ThumbsUp,
  ThumbsDown,
  ChevronRight,
  User,
  Users
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

const STAGES = [
  { key: "NEW", label: "New", color: "bg-muted text-muted-foreground" },
  { key: "DEMO_SCHEDULED", label: "Demo Scheduled", color: "bg-chart-4/20 text-chart-4" },
  { key: "DEMO_DONE", label: "Demo Done", color: "bg-primary/10 text-primary" },
  { key: "ADMISSION_OFFERED", label: "Offer Sent", color: "bg-chart-3/20 text-chart-3" },
  { key: "ENROLLED", label: "Enrolled", color: "bg-chart-2/20 text-chart-2" },
];

function LeadCard({ lead, onSetResult }: { lead: any; onSetResult: (lead: any) => void }) {
  return (
    <Card className="border-border/60 hover:shadow-md transition-all duration-200 group">
      <CardContent className="p-3.5 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <User className="w-4 h-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground leading-tight">
                {lead.firstName} {lead.lastName || ""}
              </p>
              <p className="text-xs text-muted-foreground">{lead.source || "Manual"}</p>
            </div>
          </div>
          {lead.rating && (
            <Badge variant="outline" className="text-[10px] shrink-0">
              ⭐ {lead.rating}/5
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Phone className="w-3 h-3" />
          {lead.phone}
        </div>

        {lead.demoScheduledAt && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="w-3 h-3" />
            Demo: {new Date(lead.demoScheduledAt).toLocaleDateString("en-IN")}
          </div>
        )}

        <p className="text-[10px] text-muted-foreground">
          {formatDistanceToNow(new Date(lead.createdAt), { addSuffix: true })}
        </p>

        {/* Actions for DEMO_DONE stage */}
        {lead.stage === "DEMO_DONE" && !lead.demoResult && (
          <div className="flex gap-2 pt-1">
            <Button
              size="sm"
              className="flex-1 h-7 text-xs gap-1"
              variant="default"
              onClick={() => onSetResult({ ...lead, selectedResult: "GOOD" })}
            >
              <ThumbsUp className="w-3 h-3" /> Good
            </Button>
            <Button
              size="sm"
              className="flex-1 h-7 text-xs gap-1"
              variant="outline"
              onClick={() => onSetResult({ ...lead, selectedResult: "OK" })}
            >
              <ThumbsDown className="w-3 h-3" /> OK
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function LeadsPage() {
  const queryClient = useQueryClient();
  const [activeStage, setActiveStage] = useState("ALL");
  const [newLeadOpen, setNewLeadOpen] = useState(false);
  const [resultLead, setResultLead] = useState<any>(null);
  const [form, setForm] = useState({ firstName: "", phone: "", email: "" });

  const { data: leads = [], isLoading } = useQuery({
    queryKey: ["leads"],
    queryFn: async () => (await api.get("/leads")).data,
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => api.post("/leads", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      toast.success("Lead created!");
      setNewLeadOpen(false);
      setForm({ firstName: "", phone: "", email: "" });
    },
    onError: (e: any) => toast.error(e.response?.data?.message || "Failed to create lead"),
  });

  const resultMutation = useMutation({
    mutationFn: ({ id, result }: { id: string; result: string }) =>
      api.patch(`/leads/${id}/demo-result`, { result }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      toast.success("Demo result saved! Follow-up automation triggered.");
      setResultLead(null);
    },
    onError: () => toast.error("Failed to save result"),
  });

  const filtered = activeStage === "ALL" ? leads : leads.filter((l: any) => l.stage === activeStage);

  const stageCount = (key: string) => leads.filter((l: any) => l.stage === key).length;

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Leads Pipeline</h1>
          <p className="text-sm text-muted-foreground">{leads.length} total leads</p>
        </div>
        <Button size="sm" className="gap-2 shrink-0" onClick={() => setNewLeadOpen(true)}>
          <Plus className="w-4 h-4" /> Add Lead
        </Button>
      </div>

      {/* Stage Filter Tabs */}
      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <Tabs value={activeStage} onValueChange={setActiveStage}>
          <TabsList className="h-9 w-max min-w-full sm:min-w-0">
            <TabsTrigger value="ALL" className="text-xs px-3">
              All ({leads.length})
            </TabsTrigger>
            {STAGES.map((s) => (
              <TabsTrigger key={s.key} value={s.key} className="text-xs px-3">
                {s.label} ({stageCount(s.key)})
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Leads Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No leads in this stage</p>
          <p className="text-sm mt-1">Create a new lead to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((lead: any) => (
            <LeadCard key={lead.id} lead={lead} onSetResult={setResultLead} />
          ))}
        </div>
      )}

      {/* New Lead Dialog */}
      <Dialog open={newLeadOpen} onOpenChange={setNewLeadOpen}>
        <DialogContent className="max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle>Add New Lead</DialogTitle>
            <DialogDescription>
              Manually add a lead to your pipeline.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>First Name *</Label>
              <Input
                placeholder="Parent's name"
                value={form.firstName}
                onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Phone *</Label>
              <Input
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                placeholder="optional"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <Button
              className="w-full"
              disabled={!form.firstName || !form.phone || createMutation.isPending}
              onClick={() => createMutation.mutate(form)}
            >
              {createMutation.isPending ? "Creating..." : "Create Lead"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Set Demo Result Dialog */}
      <Dialog open={!!resultLead} onOpenChange={() => setResultLead(null)}>
        <DialogContent className="max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle>Set Demo Result</DialogTitle>
            <DialogDescription>
              Record how the demo went to trigger the right follow-up.
            </DialogDescription>
          </DialogHeader>
          {resultLead && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                How did the demo go for{" "}
                <span className="font-semibold text-foreground">{resultLead.firstName}</span>?
              </p>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="default"
                  className="h-16 flex-col gap-1"
                  disabled={resultMutation.isPending}
                  onClick={() => resultMutation.mutate({ id: resultLead.id, result: "GOOD" })}
                >
                  <ThumbsUp className="w-5 h-5" />
                  <span className="text-xs">GOOD</span>
                  <span className="text-[10px] opacity-70">Send admission form</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-16 flex-col gap-1"
                  disabled={resultMutation.isPending}
                  onClick={() => resultMutation.mutate({ id: resultLead.id, result: "OK" })}
                >
                  <ThumbsDown className="w-5 h-5" />
                  <span className="text-xs">OK</span>
                  <span className="text-[10px] opacity-70">Create follow-up task</span>
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
