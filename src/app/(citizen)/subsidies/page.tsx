import { auth } from "@clerk/nextjs/server";
import { connectToDatabase } from "@/lib/database/mongoose";
import Enrollment from "@/lib/database/model/enrollment.model";
import Scheme from "@/lib/database/model/scheme.model";
import User from "@/lib/database/model/user.model";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ClaimBenefitButton from "@/components/ClaimBenefitButton";
import { Wallet, Calendar, ShieldCheck, ArrowUpRight } from "lucide-react";

export default async function CitizenDashboard() {
  const { userId } = await auth();
  await connectToDatabase();

  const mongoUser = await User.findOne({ clerkId: userId });
  if (!mongoUser) return null;

  const activeEnrollments = await Enrollment.find({
    citizenId: mongoUser._id,
    status: "APPROVED",
    isVerifiedOnChain: true,
  }).populate({
    path: "schemeId",
    model: Scheme,
  });

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto p-4 md:p-8 bg-background">
      <div className="flex flex-col gap-1 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">My Subsidies</h1>
        <p className="text-muted-foreground font-medium">Verified government benefits linked to your account.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeEnrollments.length > 0 ? (
          activeEnrollments.map((enrollment) => {
            const scheme = enrollment.schemeId as any;
            return (
              <Card key={enrollment._id.toString()} className="group border-border bg-card text-card-foreground shadow-sm hover:shadow-md transition-all duration-300 flex flex-col border-2 rounded-2xl">
                
                <CardHeader className="pb-4 pt-6 px-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <ShieldCheck className="h-5 w-5 text-primary" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-primary italic">On-Chain Verified</span>
                    </div>
                    <Badge variant="outline" className="border-primary/20 text-primary font-mono text-[10px] px-2 py-0 bg-primary/5">
                      {scheme.tokenSymbol}
                    </Badge>
                  </div>
                  
                  <CardTitle className="text-xl font-bold tracking-tight text-foreground min-h-[3rem] line-clamp-2">
                    {scheme.title}
                  </CardTitle>
                </CardHeader>

                <CardContent className="py-4 px-6 flex-1">
                  {/* High Contrast Info Box */}
                  <div className="grid grid-cols-2 gap-0 rounded-xl border border-border bg-muted/30 overflow-hidden">
                    <div className="p-4 space-y-1 bg-background/50">
                      <p className="text-muted-foreground text-[10px] uppercase font-black tracking-widest">Benefit</p>
                      <p className="text-xl font-bold text-foreground">₹{scheme.benefitPerCitizen}</p>
                    </div>
                    
                    <div className="p-4 space-y-1 border-l border-border bg-background/50">
                      <p className="text-muted-foreground text-[10px] uppercase font-black tracking-widest">Cycle</p>
                      <p className="text-sm font-bold text-foreground">Monthly</p>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="flex flex-col gap-4 p-6 pt-2">
                  <ClaimBenefitButton
                    contractAddress={scheme.contractAddress}
                    isVerified={true}
                    aadhaarNumber={mongoUser.aadhaarNumber}
                    schemeId={scheme._id.toString()}
                    citizenClerkId={userId!}
                    walletAddress={mongoUser.walletAddress}
                    tokenSymbol={scheme.tokenSymbol}
                    benefitAmount={scheme.benefitPerCitizen.toString()}
                  />
                  
                  <div className="flex items-center justify-center gap-1.5 opacity-60">
                     <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                     <p className="text-[9px] font-bold text-muted-foreground tracking-widest uppercase">
                       Secure Blockchain Node Active
                     </p>
                  </div>
                </CardFooter>
              </Card>
            );
          })
        ) : (
          <div className="col-span-full py-24 text-center border-4 border-dotted rounded-3xl bg-muted/10">
            <Wallet className="h-10 w-10 text-muted-foreground/40 mx-auto mb-4" />
            <p className="text-foreground font-bold text-xl">No Subsidies Found</p>
            <p className="text-muted-foreground mt-1">Please apply for a scheme to see your benefits here.</p>
          </div>
        )}
      </div>
    </div>
  );
}