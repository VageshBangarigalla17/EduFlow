"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAuthStore } from "@/lib/store/auth-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  GraduationCap,
  AlertCircle,
  CheckSquare,
  Users,
  PhoneCall,
  Calendar,
  ArrowRight,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  href,
  loading,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  color: string;
  href: string;
  loading: boolean;
}) {
  return (
    <Link href={href}>
      <Card className="hover:shadow-md transition-all duration-200 cursor-pointer group border-border/60 hover:border-primary/30">
        <CardContent className="p-4 sm:p-5">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {title}
              </p>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <p className="text-3xl font-bold text-foreground">{value}</p>
              )}
            </div>
            <div className={cn("p-2.5 rounded-xl", color)}>
              <Icon className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center gap-1 mt-3 text-xs text-muted-foreground group-hover:text-primary transition-colors">
            View all <ArrowRight className="w-3 h-3" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

const priorityColor = {
  HIGH: "bg-destructive text-destructive-foreground",
  NORMAL: "bg-secondary text-secondary-foreground",
  LOW: "bg-muted text-muted-foreground",
};

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  const { data, isLoading } = useQuery({
    queryKey: ["dashboard", "metrics"],
    queryFn: async () => {
      const res = await api.get("/dashboard/metrics");
      return res.data;
    },
    refetchInterval: 1000 * 60 * 5,
  });

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground">
            {greeting()}, {user?.firstName} 👋
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Here's what's happening today
          </p>
        </div>
        <Button size="sm" variant="outline" className="shrink-0 gap-2" asChild>
          <Link href="/leads/new">
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">New Lead</span>
          </Link>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Demos Today"
          value={data?.demosToday ?? 0}
          icon={Calendar}
          color="bg-primary/10 text-primary"
          href="/leads"
          loading={isLoading}
        />
        <StatCard
          title="Fees Overdue"
          value={data?.overdueFeesCount ?? 0}
          icon={AlertCircle}
          color="bg-destructive/10 text-destructive"
          href="/fees"
          loading={isLoading}
        />
        <StatCard
          title="Active Students"
          value={data?.activeStudents ?? 0}
          icon={GraduationCap}
          color="bg-chart-3/20 text-chart-3"
          href="/students"
          loading={isLoading}
        />
        <StatCard
          title="Open Tasks"
          value={data?.pendingTasksCount ?? 0}
          icon={CheckSquare}
          color="bg-chart-4/20 text-chart-4"
          href="/tasks"
          loading={isLoading}
        />
      </div>

      {/* High-priority alert */}
      {!isLoading && data?.highPriorityTasksCount > 0 && (
        <div className="flex items-center gap-3 p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-sm font-medium">
          <Zap className="w-4 h-4 shrink-0" />
          <span>
            {data.highPriorityTasksCount} high-priority{" "}
            {data.highPriorityTasksCount === 1 ? "task requires" : "tasks require"} your
            immediate attention
          </span>
          <Button size="sm" variant="destructive" className="ml-auto shrink-0 h-7 text-xs" asChild>
            <Link href="/tasks?priority=HIGH">View</Link>
          </Button>
        </div>
      )}

      {/* Recent Tasks */}
      <Card className="border-border/60">
        <CardHeader className="pb-3 flex-row items-center justify-between">
          <CardTitle className="text-base font-semibold">Today's Tasks</CardTitle>
          <Button variant="ghost" size="sm" className="text-xs text-muted-foreground gap-1" asChild>
            <Link href="/tasks">
              All tasks <ArrowRight className="w-3 h-3" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 rounded-lg" />
              ))}
            </div>
          ) : data?.recentTasks?.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground text-sm">
              <CheckSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
              No pending tasks — you're all caught up!
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {data?.recentTasks?.map((task: any) => (
                <div key={task.id} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/40 transition-colors">
                  <div className={cn("p-1.5 rounded-lg", task.priority === "HIGH" ? "bg-destructive/10" : "bg-muted")}>
                    <PhoneCall className={cn("w-3.5 h-3.5", task.priority === "HIGH" ? "text-destructive" : "text-muted-foreground")} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{task.title}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {task.student?.firstName || task.lead?.firstName || "—"}
                      {task.dueAt && ` · Due ${formatDistanceToNow(new Date(task.dueAt), { addSuffix: true })}`}
                    </p>
                  </div>
                  <Badge
                    className={cn("text-[10px] shrink-0", priorityColor[task.priority as keyof typeof priorityColor])}
                  >
                    {task.priority}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
