import { useState, type FormEvent } from "react";
import { Download, LockKeyhole } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { reportLeadSchema } from "@/lib/report-lead";
import type { RoiMarket } from "@/lib/roi";

export function ReportDownloadDialog({ open, onOpenChange, market, onDownload }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  market: RoiMarket;
  onDownload: () => Promise<void>;
}) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedLead, setSavedLead] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const parsed = reportLeadSchema.safeParse({ fullName: form.get("fullName"), email: form.get("email") });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Please check your details."); return; }
    setSending(true);
    setError(null);
    try {
      const leadKey = JSON.stringify([parsed.data, market]);
      if (savedLead !== leadKey) {
        const { error: insertError } = await supabase.from("access_requests").insert({
          full_name: parsed.data.fullName, email: parsed.data.email, market,
          message: "Requested full PDF Investment Report from Yieldstone ROI Calculator.",
        });
        if (insertError) throw new Error("We could not save your details. Please try again.");
        setSavedLead(leadKey);
      }
      await onDownload();
      onOpenChange(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your report could not be downloaded. Please try again.");
    } finally { setSending(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!sending) { setError(null); onOpenChange(next); } }}>
      <DialogContent>
        <DialogHeader>
          <LockKeyhole className="mb-2 size-6 text-primary" />
          <DialogTitle className="font-display text-2xl">Your full Investment Report</DialogTitle>
          <DialogDescription>Get your complete 10-year projection, cash-flow breakdown and investment assumptions as a PDF.</DialogDescription>
        </DialogHeader>
        <form onSubmit={(event) => void submit(event)} className="space-y-4">
          <div className="space-y-2"><Label htmlFor="report-name">Name</Label><Input id="report-name" name="fullName" autoComplete="name" required minLength={2} maxLength={100} /></div>
          <div className="space-y-2"><Label htmlFor="report-email">Email</Label><Input id="report-email" name="email" type="email" autoComplete="email" required maxLength={255} /></div>
          <p className="text-xs text-muted-foreground">Your details are saved privately with your report request. No account or payment required.</p>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="w-full" size="lg" disabled={sending}><Download />{sending ? "Preparing your report…" : "Download Investment Report"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}