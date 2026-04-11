"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Loader2, CheckCircle2 } from "lucide-react";
import { applyForScheme } from "@/lib/actions/enrollment.actions";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function ApplySchemeButton({ 
  citizenClerkId, 
  citizenId, 
  schemeId, 
  walletAddress 
}: any) {
  const [isLoading, setIsLoading] = useState(false);
  const [income, setIncome] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const handleApply = async () => {
    if (!income) return toast.error("Please enter your annual income");
    
    try {
      setIsLoading(true);
      const res = await applyForScheme({
        citizenClerkId,
        citizenId,
        schemeId,
        walletAddress,
        eligibilityData: { "Annual Income": income }
      });

      if (res.error) throw new Error(res.error);

      toast.success("Application submitted successfully!");
      setIsOpen(false);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-lg">
          <FileText className="mr-2 h-5 w-5" />
          Apply for Scheme
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Verify Eligibility</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Declared Annual Income (₹)</label>
            <input 
              type="number" 
              className="w-full p-2 border rounded-md"
              placeholder="e.g. 150000"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
            />
            <p className="text-xs text-slate-500">This will be verified against your uploaded documents.</p>
          </div>
          <Button onClick={handleApply} disabled={isLoading} className="w-full">
            {isLoading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
            Submit Application
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}