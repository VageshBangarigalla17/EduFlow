"use client";

import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Building2, Users, Plus, Loader2, UserCheck, UserX } from "lucide-react";
import { useAuthStore } from "@/lib/store/auth-store";
import { cn } from "@/lib/utils";

interface InstituteForm {
  name: string;
  email: string;
  phone: string;
  address: string;
  logoUrl: string;
}

const EMPTY_TEACHER = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  role: "TEACHER" as "TEACHER" | "INSTITUTE_ADMIN",
};

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((s) => s.user);
  const canManage =
    currentUser?.role === "INSTITUTE_ADMIN" || currentUser?.role === "MASTER_ADMIN";

  const [form, setForm] = useState<InstituteForm>({
    name: "",
    email: "",
    phone: "",
    address: "",
    logoUrl: "",
  });
  const [addOpen, setAddOpen] = useState(false);
  const [teacher, setTeacher] = useState(EMPTY_TEACHER);

  const { data: institute, isLoading: instituteLoading } = useQuery({
    queryKey: ["institute", "me"],
    queryFn: async () => (await api.get("/institutes/me")).data,
  });

  useEffect(() => {
    if (institute) {
      setForm({
        name: institute.name ?? "",
        email: institute.email ?? "",
        phone: institute.phone ?? "",
        address: institute.address ?? "",
        logoUrl: institute.logoUrl ?? "",
      });
    }
  }, [institute]);

  const saveInstitute = useMutation({
    mutationFn: (data: InstituteForm) => api.patch("/institutes/me", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["institute", "me"] });
      toast.success("Institute settings saved!");
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Failed to save settings"),
  });

  const { data: team = [], isLoading: teamLoading } = useQuery({
    queryKey: ["users"],
    queryFn: async () => (await api.get("/users")).data,
    enabled: canManage,
  });

  const addTeacher = useMutation({
    mutationFn: (data: typeof EMPTY_TEACHER) => api.post("/users", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("Team member added!");
      setAddOpen(false);
      setTeacher(EMPTY_TEACHER);
    },
    onError: (e: any) =>
      toast.error(e.response?.data?.message || "Failed to add team member"),
  });

  const toggleStatus = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.patch(`/users/${id}/status`, { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      toast.success("Member status updated");
    },
    onError: () => toast.error("Failed to update status"),
  });

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your institute profile and team members
        </p>
      </div>

      {/* Institute Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" />
            <CardTitle className="text-lg">Institute Profile</CardTitle>
          </div>
          <CardDescription>
            {institute?.subdomain
              ? `Subdomain: ${institute.subdomain}`
              : "Your institute details"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {instituteLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 rounded-md" />
              ))}
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Institute Name</Label>
                  <Input
                    value={form.name}
                    disabled={!canManage}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Contact Email</Label>
                  <Input
                    type="email"
                    value={form.email}
                    disabled={!canManage}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, email: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input
                    value={form.phone}
                    disabled={!canManage}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, phone: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Logo URL</Label>
                  <Input
                    value={form.logoUrl}
                    disabled={!canManage}
                    placeholder="https://..."
                    onChange={(e) =>
                      setForm((f) => ({ ...f, logoUrl: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input
                  value={form.address}
                  disabled={!canManage}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, address: e.target.value }))
                  }
                />
              </div>
              {canManage && (
                <div className="flex justify-end">
                  <Button
                    onClick={() => saveInstitute.mutate(form)}
                    disabled={saveInstitute.isPending || !form.name}
                  >
                    {saveInstitute.isPending && (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    )}
                    Save Changes
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Team Members */}
      {canManage && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                <CardTitle className="text-lg">Team Members</CardTitle>
              </div>
              <Button size="sm" className="gap-2" onClick={() => setAddOpen(true)}>
                <Plus className="w-4 h-4" /> Add Member
              </Button>
            </div>
            <CardDescription>
              Teachers and admins in your institute
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {teamLoading ? (
              <div className="space-y-2">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-14 rounded-lg" />
                ))}
              </div>
            ) : team.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No team members yet.
              </p>
            ) : (
              team.map((member: any) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border/60"
                >
                  <Avatar className="w-9 h-9 shrink-0">
                    <AvatarFallback className="text-xs font-bold bg-primary/10 text-primary">
                      {member.firstName[0]}
                      {member.lastName?.[0] || ""}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold truncate">
                        {member.firstName} {member.lastName}
                      </p>
                      <Badge variant="outline" className="text-[10px]">
                        {member.role.replace("_", " ")}
                      </Badge>
                      {!member.isActive && (
                        <Badge
                          variant="outline"
                          className="text-[10px] bg-destructive/15 text-destructive border-destructive/30"
                        >
                          Inactive
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {member.email}
                    </p>
                  </div>
                  {member.id !== currentUser?.id && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className={cn(
                        "h-8 text-xs shrink-0",
                        member.isActive
                          ? "text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          : "text-chart-3 hover:bg-chart-3/10"
                      )}
                      disabled={toggleStatus.isPending}
                      onClick={() =>
                        toggleStatus.mutate({
                          id: member.id,
                          isActive: !member.isActive,
                        })
                      }
                    >
                      {member.isActive ? (
                        <>
                          <UserX className="w-3.5 h-3.5 mr-1" /> Deactivate
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-3.5 h-3.5 mr-1" /> Activate
                        </>
                      )}
                    </Button>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {/* Add Member Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle>Add Team Member</DialogTitle>
            <DialogDescription>
              Create a login for a teacher or admin in your institute.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>First Name *</Label>
                <Input
                  value={teacher.firstName}
                  onChange={(e) =>
                    setTeacher((t) => ({ ...t, firstName: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Last Name *</Label>
                <Input
                  value={teacher.lastName}
                  onChange={(e) =>
                    setTeacher((t) => ({ ...t, lastName: e.target.value }))
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email *</Label>
              <Input
                type="email"
                value={teacher.email}
                onChange={(e) =>
                  setTeacher((t) => ({ ...t, email: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Temporary Password *</Label>
              <Input
                type="text"
                value={teacher.password}
                placeholder="min 6 characters"
                onChange={(e) =>
                  setTeacher((t) => ({ ...t, password: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <select
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                value={teacher.role}
                onChange={(e) =>
                  setTeacher((t) => ({
                    ...t,
                    role: e.target.value as "TEACHER" | "INSTITUTE_ADMIN",
                  }))
                }
              >
                <option value="TEACHER">Teacher</option>
                <option value="INSTITUTE_ADMIN">Institute Admin</option>
              </select>
            </div>
            <Button
              className="w-full"
              disabled={
                !teacher.firstName ||
                !teacher.lastName ||
                !teacher.email ||
                teacher.password.length < 6 ||
                addTeacher.isPending
              }
              onClick={() => addTeacher.mutate(teacher)}
            >
              {addTeacher.isPending && (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              )}
              Add Member
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
