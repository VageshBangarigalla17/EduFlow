"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { GraduationCap, Star, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const schema = z.object({
  firstName: z.string().min(2, "Enter your name"),
  phone: z.string().min(10, "Enter a valid phone number"),
  rating: z.number().min(1).max(5),
});
type FormData = z.infer<typeof schema>;

export default function DemoFeedbackPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { rating: 0 },
  });

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      await api.post("/leads/demo-feedback", data);
      setSubmitted(true);
      if (data.rating >= 4) {
        toast.success("Thank you! We'll reach out to schedule your free demo class.");
      } else {
        toast.info("Thank you for your feedback!");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4">
        <div className="text-center space-y-4 max-w-sm">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-chart-3/20 text-chart-3 mb-2">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold">Thank You!</h2>
          <p className="text-muted-foreground">
            {selectedRating >= 4
              ? "Great! Our teacher will contact you soon to schedule a free demo class for your child. 🎉"
              : "Thank you for your honest feedback. We appreciate it!"}
          </p>
          {selectedRating >= 4 && (
            <p className="text-sm text-primary font-medium">
              📱 Keep an eye on WhatsApp — you'll receive a message from us shortly.
            </p>
          )}
        </div>
      </div>
    );
  }

  const starLabels = ["", "Poor", "Fair", "Good", "Very Good", "Excellent"];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30 mb-2">
            <GraduationCap className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold">How was the demo?</h1>
          <p className="text-muted-foreground text-sm">
            Share your feedback and get a free demo class for your child!
          </p>
        </div>

        <Card className="border-border/50 shadow-xl">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Star Rating */}
              <div className="space-y-2">
                <Label>Your Rating *</Label>
                <div className="flex items-center justify-center gap-2 py-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => {
                        setSelectedRating(star);
                        setValue("rating", star);
                      }}
                      className="focus:outline-none transition-transform hover:scale-110"
                    >
                      <Star
                        className={cn(
                          "w-9 h-9 transition-colors",
                          (hoverRating || selectedRating) >= star
                            ? "fill-chart-4 text-chart-4"
                            : "text-muted-foreground"
                        )}
                      />
                    </button>
                  ))}
                </div>
                {selectedRating > 0 && (
                  <p className="text-center text-sm font-medium text-primary">
                    {starLabels[selectedRating]}
                  </p>
                )}
                {errors.rating && <p className="text-destructive text-xs text-center">Please select a rating</p>}
              </div>

              <div className="space-y-2">
                <Label>Your Name *</Label>
                <Input placeholder="e.g. Priya's Parent" {...register("firstName")} />
                {errors.firstName && <p className="text-destructive text-xs">{errors.firstName.message}</p>}
              </div>

              <div className="space-y-2">
                <Label>WhatsApp Number *</Label>
                <Input placeholder="+91 98765 43210" {...register("phone")} />
                {errors.phone && <p className="text-destructive text-xs">{errors.phone.message}</p>}
                <p className="text-xs text-muted-foreground">
                  📱 We'll send your free demo confirmation via WhatsApp
                </p>
              </div>

              <Button type="submit" className="w-full h-11 font-semibold" disabled={loading}>
                {loading && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Submit Feedback
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
