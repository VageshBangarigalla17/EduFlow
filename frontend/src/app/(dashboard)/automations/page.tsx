"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Zap, Plus, Pencil, Trash2, MessageSquare, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

const TRIGGERS: { key: string; label: string }[] = [
  { key: "LEAD_CAPTURED", label: "Lead Captured" },
  { key: "DEMO_REMINDER", label: "Demo Reminder" },
  { key: "DEMO_DONE_GOOD", label: "Demo — GOOD" },
  { key: "DEMO_DONE_OK", label: "Demo — OK" },
  { key: "FEE_DUE_3_DAYS", label: "Fee Due (3 days)" },
  { key: "FEE_DUE_1_DAY", label: "Fee Due (1 day)" },
  { key: "FEE_OVERDUE_2_DAYS", label: "Fee Overdue (2 days)" },
  { key: "FEE_OVERDUE_5_DAYS", label: "Fee Overdue (5 days)" },
  { key: "STUDENT_CHURNED", label: "Student Churned" },
  { key: "WINBACK_D3", label: "Win-Back D+3" },
  { key: "WINBACK_D7", label: "Win-Back D+7" },
  { key: "WINBACK_D14", label: "Win-Back D+14" },
];

const triggerLabel = (key: string) =>
  TRIGGERS.find((t) => t.key === key)?.label ?? key;

const EMPTY_FORM = {
  name: "",
  trigger: "",
  templateId: "",
  delayHours: 0,
  isActive: true,
};

export default function AutomationsPage() {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<typeof EMPTY_FORM>(EMPTY_FORM);

  const { data: rules = [], isLoading } = useQuery({
    queryKey: ["automations"],
    queryFn: async () => (await api.get("/automations")).data,
  });

  const { data: templates = [] } = useQuery({
    queryKey: ["templates"],
    queryFn: async () => (await api.get("/templates")).data,
  });

  const saveMutation = useMutation({
    mutationFn: (data: any) => {
      const payload = {
        name: data.name,
        trigger: data.trigger,
        templateId: data.templateId || undefined,
        delayHours: Number(data.delayHours) || 0,
        isActive: data.isActive,
      };
      return editing
        ? api.patch(`/automations/${editing.id}`, payload)
        : api.post("/automations", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
      toast.success(editing ? "Automation updated!" : "Automation created!");
      setOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
    },
    onError: (e: any) => toast.error(e.response?.data?.message || "Failed to save automation"),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.patch(`/automations/${id}`, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
      toast.success("Automation status updated");
    },
    onError: () => toast.error("Failed to update status"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/automations/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["automations"] });
      toast.success("Automation deleted");
    },
    onError: () => toast.error("Failed to delete automation"),
  });

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (rule: any) => {
    setEditing(rule);
    setForm({
      name: rule.name,
      trigger: rule.trigger,
      templateId: rule.templateId || "",
      delayHours: rule.delayHours ?? 0,
      isActive: rule.isActive,
    });
    setOpen(true);
  };

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Automations</h1>
          <p className="text-sm text-muted-foreground">
            Rules that fire a WhatsApp template when an event happens
          </p>
        </div>
        <Button size="sm" className="gap-2 shrink-0" onClick={openCreate}>
          <Plus className="w-4 h-4" /> New Rule
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : rules.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          <Zap className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No automation rules yet</p>
          <p className="text-sm mt-1">
            Create a rule to auto-send a template on a trigger
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {rules.map((rule: any) => (
            <Card key={rule.id} className="border-border/60">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <p className="text-sm font-semibold">{rule.name}</p>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px]",
                          rule.isActive
                            ? "bg-chart-3/15 text-chart-3 border-chart-3/30"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {rule.isActive ? "Active" : "Paused"}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Zap className="w-3 h-3" /> {triggerLabel(rule.trigger)}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        {rule.template?.name || "No template"}
                      </span>
                      {rule.delayHours > 0 && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {rule.delayHours}h delay
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-xs"
                      disabled={toggleMutation.isPending}
                      onClick={() =>
                        toggleMutation.mutate({ id: rule.id, isActive: !rule.isActive })
                      }
                    >
                      {rule.isActive ? "Pause" : "Activate"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => openEdit(rule)}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      disabled={deleteMutation.isPending}
                      onClick={() => {
                        if (confirm(`Delete automation "${rule.name}"?`)) {
                          deleteMutation.mutate(rule.id);
                        }
                      }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg mx-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Automation" : "New Automation Rule"}</DialogTitle>
            <DialogDescription>
              Choose a trigger event and the WhatsApp template to send when it fires.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Rule Name *</Label>
              <Input
                placeholder="e.g. Welcome new leads"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Trigger *</Label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={form.trigger}
                  onChange={(e) => setForm((f) => ({ ...f, trigger: e.target.value }))}
                >
                  <option value="">— Select trigger —</option>
                  {TRIGGERS.map((t) => (
                    <option key={t.key} value={t.key}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Delay (hours)</Label>
                <Input
                  type="number"
                  min={0}
                  value={form.delayHours}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, delayHours: Number(e.target.value) }))
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Message Template</Label>
              <select
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={form.templateId}
                onChange={(e) => setForm((f) => ({ ...f, templateId: e.target.value }))}
              >
                <option value="">— None —</option>
                {templates.map((t: any) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              {templates.length === 0 && (
                <p className="text-xs text-muted-foreground">
                  No templates yet — create one on the Templates page first.
                </p>
              )}
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              />
              Active (fires immediately when enabled)
            </label>
            <Button
              className="w-full"
              disabled={!form.name || !form.trigger || saveMutation.isPending}
              onClick={() => saveMutation.mutate(form)}
            >
              {saveMutation.isPending
                ? "Saving..."
                : editing
                ? "Update Rule"
                : "Create Rule"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
