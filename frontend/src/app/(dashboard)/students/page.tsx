"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  GraduationCap,
  Phone,
  IndianRupee,
  UserX,
  Search,
  Plus,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

const statusColor = {
  ACTIVE: "bg-chart-3/15 text-chart-3 border-chart-3/30",
  INACTIVE: "bg-muted text-muted-foreground",
  CHURNED: "bg-destructive/15 text-destructive border-destructive/30",
};

export default function StudentsPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("ACTIVE");
  const [search, setSearch] = useState("");

  const { data: students = [], isLoading } = useQuery({
    queryKey: ["students", status],
    queryFn: async () => (await api.get(`/students?status=${status}`)).data,
  });

  const churnMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/students/${id}/churn`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      toast.success("Student marked as churned. Win-back sequence started.");
    },
    onError: () => toast.error("Action failed"),
  });

  const filtered = students.filter(
    (s: any) =>
      s.firstName.toLowerCase().includes(search.toLowerCase()) ||
      s.phone.includes(search) ||
      s.parentName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Students</h1>
          <p className="text-sm text-muted-foreground">{students.length} {status.toLowerCase()} students</p>
        </div>
        <Button size="sm" className="gap-2 shrink-0" asChild>
          <Link href="/students/new">
            <Plus className="w-4 h-4" /> Enroll
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, phone..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Tabs value={status} onValueChange={setStatus} className="w-full sm:w-auto">
          <TabsList className="w-full sm:w-auto h-9">
            <TabsTrigger value="ACTIVE" className="text-xs flex-1 sm:flex-none">Active</TabsTrigger>
            <TabsTrigger value="CHURNED" className="text-xs flex-1 sm:flex-none">Churned</TabsTrigger>
            <TabsTrigger value="INACTIVE" className="text-xs flex-1 sm:flex-none">Inactive</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Student List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          <GraduationCap className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No students found</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((student: any) => (
            <Card key={student.id} className="border-border/60 hover:shadow-sm transition-all">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10 shrink-0">
                    <AvatarFallback className="text-sm font-bold bg-primary/10 text-primary">
                      {student.firstName[0]}{student.lastName?.[0] || ""}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-foreground">
                        {student.firstName} {student.lastName || ""}
                      </p>
                      <Badge
                        variant="outline"
                        className={cn("text-[10px]", statusColor[student.status as keyof typeof statusColor])}
                      >
                        {student.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Phone className="w-3 h-3" /> {student.parentPhone || student.phone}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <IndianRupee className="w-3 h-3" /> {student.monthlyFee}/mo
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {student.status === "ACTIVE" && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                        onClick={() => {
                          if (confirm(`Mark ${student.firstName} as churned?`)) {
                            churnMutation.mutate(student.id);
                          }
                        }}
                        disabled={churnMutation.isPending}
                      >
                        <UserX className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0" asChild>
                      <Link href={`/students/${student.id}`}>
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
