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
import { Building2, Plus, Users, GraduationCap, UserPlus, ShieldAlert } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";

const EMPTY_FORM = {
  name: "",
  subdomain: "",
  email: "",
  phone: "",
  address: "",
};

export default function TenantsPage() {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((s) => s.user);
  const isMaster = currentUser?.role === "MASTER_ADMIN";

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<typeof EMPTY_FORM>(EMPTY_FORM);

  const { data: institutes = [], isLoading } = useQuery({
    queryKey: ["institutes"],
    queryFn: async () => (await api.get("/institutes")).data,
    enabled: isMaster,
  });

  const createMutation = useMutation({
    mutationFn: (data: typeof EMPTY_FORM) => api.post("/institutes", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["institutes"] });
      toast.success("Tenant onboarded!");
      setOpen(false);
      setForm(EMPTY_FORM);
    },
    onError: (e: any) => toast.error(e.response?.data?.message || "Failed to create tenant"),
  });

  if (!isMaster) {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="py-16 text-center text-muted-foreground">
          <ShieldAlert className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="font-medium">Master admin only</p>
          <p className="text-sm mt-1">
            This page is restricted to platform administrators.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Tenants</h1>
          <p className="text-sm text-muted-foreground">
            {institutes.length} tuition center{institutes.length === 1 ? "" : "s"} on the platform
          </p>
        </div>
        <Button size="sm" className="gap-2 shrink-0" onClick={() => setOpen(true)}>
          <Plus className="w-4 h-4" /> Onboard Tenant
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : institutes.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          <Building2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No tenants yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {institutes.map((inst: any) => (
            <Card key={inst.id} className="border-border/60">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold">{inst.name}</p>
                      <Badge variant="outline" className="text-[10px] font-mono">
                        {inst.subdomain}
                      </Badge>
                      {!inst.isActive && (
                        <Badge
                          variant="outline"
                          className="text-[10px] bg-destructive/15 text-destructive border-destructive/30"
                        >
                          Inactive
                        </Badge>
                      )}
                    </div>
                    {inst.email && (
                      <p className="text-xs text-muted-foreground mt-0.5 truncate">
                        {inst.email}
                      </p>
                    )}
                    {inst._count && (
                      <div className="flex items-center gap-3 mt-2 flex-wrap text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" /> {inst._count.users} staff
                        </span>
                        <span className="flex items-center gap-1">
                          <GraduationCap className="w-3 h-3" /> {inst._count.students} students
                        </span>
                        <span className="flex items-center gap-1">
                          <UserPlus className="w-3 h-3" /> {inst._count.leads} leads
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Onboard Tenant Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle>Onboard New Tenant</DialogTitle>
            <DialogDescription>
              Create a new tuition center (institute) on the platform.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Institute Name *</Label>
              <Input
                placeholder="e.g. Bright Minds Academy"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="space-y-2">
              <Label>Subdomain *</Label>
              <Input
                placeholder="e.g. brightminds"
                value={form.subdomain}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    subdomain: e.target.value.toLowerCase().replace(/\s+/g, ""),
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Contact Email</Label>
              <Input
                type="email"
                placeholder="optional"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 gap-3">
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  placeholder="optional"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input
                  placeholder="optional"
                  value={form.address}
                  onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
                />
              </div>
            </div>
            <Button
              className="w-full"
              disabled={!form.name || !form.subdomain || createMutation.isPending}
              onClick={() => createMutation.mutate(form)}
            >
              {createMutation.isPending ? "Creating..." : "Onboard Tenant"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
