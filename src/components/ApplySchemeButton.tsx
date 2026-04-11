"use client"

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FileText, Loader2, CheckCircle2, UploadCloud } from "lucide-react";
import { applyForScheme } from "@/lib/actions/enrollment.actions";
import { toast } from "sonner";
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ApplySchemeButton({ 
  citizenClerkId, 
  citizenId, 
  schemeId, 
  walletAddress,
  formTemplate // 🚀 Receives the Admin's custom form
}: any) {
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  // Store the citizen's answers dynamically
  const [textAnswers, setTextAnswers] = useState<Record<string, string>>({});
  const [docAnswers, setDocAnswers] = useState<Record<string, string>>({});

  const handleApply = async () => {
    // 1. Validation to ensure they didn't leave anything blank
    if (formTemplate?.textFields) {
      for (const field of formTemplate.textFields) {
        if (!textAnswers[field]?.trim()) return toast.error(`Please provide: ${field}`);
      }
    }
    if (formTemplate?.documentFields) {
      for (const doc of formTemplate.documentFields) {
        if (!docAnswers[doc]?.trim()) return toast.error(`Please provide link for: ${doc}`);
      }
    }
    
    try {
      setIsLoading(true);

      // 2. Format documents for the database (e.g., ["Aadhaar: https://...", "Income: https://..."])
      const formattedDocs = Object.entries(docAnswers).map(([name, link]) => `${name}: ${link}`);

      const res = await applyForScheme({
        citizenClerkId,
        citizenId,
        schemeId,
        walletAddress,
        eligibilityData: textAnswers, 
        uploadedDocuments: formattedDocs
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

  const hasRequirements = (formTemplate?.textFields?.length || 0) > 0 || (formTemplate?.documentFields?.length || 0) > 0;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full bg-blue-600 hover:bg-blue-700 h-12 text-lg shadow-md">
          <FileText className="mr-2 h-5 w-5" /> Apply for Scheme
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Complete Application</DialogTitle>
          <DialogDescription>
            {hasRequirements 
              ? "Please provide the following details required by the government." 
              : "Confirm your application to enroll in this scheme."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          
          {/* 🚀 Render Text Questions */}
          {formTemplate?.textFields?.map((question: string, index: number) => (
            <div key={`text-${index}`} className="space-y-2">
              <Label className="text-sm font-semibold">{question}</Label>
              <Input 
                placeholder={`Enter ${question.toLowerCase()}`}
                value={textAnswers[question] || ""}
                onChange={(e) => setTextAnswers(prev => ({ ...prev, [question]: e.target.value }))}
              />
            </div>
          ))}

          {/* 🚀 Render Document Links */}
          {formTemplate?.documentFields?.map((doc: string, index: number) => (
            <div key={`doc-${index}`} className="space-y-2 p-4 bg-slate-50 border rounded-lg">
              <Label className="flex items-center gap-2 text-sm font-semibold">
                <UploadCloud className="h-4 w-4 text-blue-600" /> {doc}
              </Label>
              <Input 
                type="url"
                placeholder="Paste Google Drive Link"
                value={docAnswers[doc] || ""}
                onChange={(e) => setDocAnswers(prev => ({ ...prev, [doc]: e.target.value }))}
                className="bg-white"
              />
            </div>
          ))}

          <Button onClick={handleApply} disabled={isLoading} className="w-full h-11 bg-blue-600 hover:bg-blue-700">
            {isLoading ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
            Submit Final Application
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}