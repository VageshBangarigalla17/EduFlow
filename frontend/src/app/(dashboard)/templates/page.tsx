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
import { Textarea } from "@/components/ui/textarea";
import { MessageSquare, Plus, Pencil, Zap } from "lucide-react";

const TRIGGERS = [
  { key: "LEAD_CAPTURED", label: "Lead Captured" },
  { key: "DEMO_DONE_GOOD", label: "Demo — GOOD" },
  { key: "DEMO_DONE_OK", label: "Demo — OK" },
  { key: "DEMO_REMINDER", label: "Demo Reminder" },
  { key: "FEE_DUE_3_DAYS", label: "Fee Due (3 days)" },
  { key: "FEE_DUE_1_DAY", label: "Fee Due (1 day)" },
  { key: "FEE_OVERDUE_2_DAYS", label: "Fee Overdue (2 days)" },
  { key: "FEE_OVERDUE_5_DAYS", label: "Fee Overdue (5 days)" },
  { key: "STUDENT_CHURNED", label: "Student Churned" },
  { key: "WINBACK_D3", label: "Win-Back D+3" },
  { key: "WINBACK_D7", label: "Win-Back D+7" },
  { key: "WINBACK_D14", label: "Win-Back D+14" },
];

const VARIABLES = ["{{name}}", "{{fee_amount}}", "{{due_date}}", "{{phone}}"];

export default function TemplatesPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: "", trigger: "", body: "" });

  const { data: templates = [], isLoading } = useQuery({
    queryKey: ["templates"],
    queryFn: async () => (await api.get("/templates")).data,
  });

  const saveMutation = useMutation({
    mutationFn: (data: any) =>
      editing ? api.patch(`/templates/${editing.id}`, data) : api.post("/templates", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["templates"] });
      toast.success(editing ? "Template updated!" : "Template created!");
      setOpen(false);
      setEditing(null);
      setForm({ name: "", trigger: "", body: "" });
    },
    onError: (e: any) => toast.error(e.response?.data?.message || "Failed to save"),
  });

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", trigger: "", body: "" });
    setOpen(true);
  };

  const openEdit = (tpl: any) => {
    setEditing(tpl);
    setForm({ name: tpl.name, trigger: tpl.trigger || "", body: tpl.body });
    setOpen(true);
  };

  const insertVar = (v: string) => setForm((f) => ({ ...f, body: f.body + v }));

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Message Templates</h1>
          <p className="text-sm text-muted-foreground">WhatsApp messages with {"{{"} variables {"}}"}  </p>
        </div>
        <Button size="sm" className="gap-2 shrink-0" onClick={openCreate}>
          <Plus className="w-4 h-4" /> New Template
        </Button>
      </div>

      {/* Variable reference */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-muted-foreground">Available variables:</span>
        {VARIABLES.map((v) => (
          <code key={v} className="text-xs bg-muted px-2 py-0.5 rounded font-mono text-primary">{v}</code>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : templates.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No templates yet</p>
          <p className="text-sm mt-1">Create your first WhatsApp message template</p>
        </div>
      ) : (
        <div className="space-y-3">
          {templates.map((tpl: any) => {
            const triggerLabel = TRIGGERS.find((t) => t.key === tpl.trigger)?.label;
            return (
              <Card key={tpl.id} className="border-border/60">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <p className="text-sm font-semibold">{tpl.name}</p>
                        {triggerLabel && (
                          <Badge variant="outline" className="text-[10px] gap-1">
                            <Zap className="w-2.5 h-2.5" /> {triggerLabel}
                          </Badge>
                        )}
                        <Badge variant="outline" className="text-[10px] bg-chart-3/10 text-chart-3 border-chart-3/30">
                          {tpl.channel}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3 font-mono bg-muted/50 p-2 rounded-md mt-1">
                        {tpl.body}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 shrink-0" onClick={() => openEdit(tpl)}>
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg mx-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Template" : "New Message Template"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "Update this WhatsApp message template and its automation trigger."
                : "Create a WhatsApp message template with variables and an automation trigger."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Template Name *</Label>
              <Input
                placeholder="e.g. Fee Reminder 3 Days"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Automation Trigger</Label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.trigger}
                onChange={(e) => setForm((f) => ({ ...f, trigger: e.target.value }))}
              >
                <option value="">— None —</option>
                {TRIGGERS.map((t) => (
                  <option key={t.key} value={t.key}>{t.label}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Message Body *</Label>
              <div className="flex flex-wrap gap-1 mb-2">
                {VARIABLES.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => insertVar(v)}
                    className="text-xs bg-primary/10 text-primary border border-primary/20 rounded px-2 py-0.5 hover:bg-primary/20 transition-colors font-mono"
                  >
                    +{v}
                  </button>
                ))}
              </div>
              <Textarea
                placeholder="Hi {{name}}, your fee of {{fee_amount}} is due on {{due_date}}. Please pay to avoid late charges."
                value={form.body}
                onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                rows={5}
                className="font-mono text-sm"
              />
            </div>
            <Button
              className="w-full"
              disabled={!form.name || !form.body || saveMutation.isPending}
              onClick={() => saveMutation.mutate(form)}
            >
              {saveMutation.isPending ? "Saving..." : editing ? "Update Template" : "Create Template"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
