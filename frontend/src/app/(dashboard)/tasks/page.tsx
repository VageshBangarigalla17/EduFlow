"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, Clock, PhoneCall, Zap, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { useState } from "react";

const priorityConfig = {
  HIGH: { color: "bg-destructive/15 text-destructive border-destructive/30", dot: "bg-destructive" },
  NORMAL: { color: "bg-primary/10 text-primary border-primary/20", dot: "bg-primary" },
  LOW: { color: "bg-muted text-muted-foreground", dot: "bg-muted-foreground" },
};

export default function TasksPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("PENDING");

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => (await api.get("/tasks")).data,
    refetchInterval: 30000,
  });

  const doneMutation = useMutation({
    mutationFn: (id: string) => api.patch(`/tasks/${id}`, { status: "DONE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("Task marked as done!");
    },
    onError: () => toast.error("Failed to update task"),
  });

  const filtered = tasks.filter((t: any) =>
    filter === "ALL" ? true : t.status === filter
  );

  const highCount = tasks.filter((t: any) => t.priority === "HIGH" && t.status !== "DONE").length;

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">Tasks</h1>
          <p className="text-sm text-muted-foreground">{tasks.filter((t: any) => t.status !== "DONE").length} open tasks</p>
        </div>
        {highCount > 0 && (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-destructive bg-destructive/10 border border-destructive/20 rounded-full px-3 py-1 shrink-0">
            <Zap className="w-3.5 h-3.5" />
            {highCount} urgent
          </div>
        )}
      </div>

      <Tabs value={filter} onValueChange={setFilter}>
        <TabsList className="w-full h-9">
          <TabsTrigger value="PENDING" className="flex-1 text-xs">Pending</TabsTrigger>
          <TabsTrigger value="IN_PROGRESS" className="flex-1 text-xs">In Progress</TabsTrigger>
          <TabsTrigger value="DONE" className="flex-1 text-xs">Done</TabsTrigger>
          <TabsTrigger value="ALL" className="flex-1 text-xs">All</TabsTrigger>
        </TabsList>
      </Tabs>

      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-muted-foreground">
          <CheckCircle2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No tasks here</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((task: any) => {
            const pcfg = priorityConfig[task.priority as keyof typeof priorityConfig];
            const isDone = task.status === "DONE";
            const contact = task.student?.phone || task.lead?.phone;

            return (
              <Card key={task.id} className={cn("border-border/60 transition-all", isDone && "opacity-60")}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={cn("w-1.5 h-full min-h-[2rem] rounded-full mt-1 shrink-0", pcfg.dot)} />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={cn("text-sm font-semibold leading-snug", isDone && "line-through text-muted-foreground")}>
                          {task.title}
                        </p>
                        <Badge variant="outline" className={cn("text-[10px] shrink-0", pcfg.color)}>
                          {task.priority}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        {(task.student || task.lead) && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <User className="w-3 h-3" />
                            {task.student?.firstName || task.lead?.firstName}
                          </span>
                        )}
                        {task.dueAt && (
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            {formatDistanceToNow(new Date(task.dueAt), { addSuffix: true })}
                          </span>
                        )}
                      </div>

                      {task.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{task.description}</p>
                      )}

                      <div className="flex items-center gap-2 mt-3">
                        {contact && (
                          <Button size="sm" variant="outline" className="h-7 text-xs gap-1.5" asChild>
                            <a href={`tel:${contact}`}>
                              <PhoneCall className="w-3 h-3" /> Call
                            </a>
                          </Button>
                        )}
                        {!isDone && (
                          <Button
                            size="sm"
                            className="h-7 text-xs gap-1.5"
                            onClick={() => doneMutation.mutate(task.id)}
                            disabled={doneMutation.isPending}
                          >
                            <CheckCircle2 className="w-3 h-3" /> Mark Done
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
