  import { auth } from "@clerk/nextjs/server";
  import { connectToDatabase } from "@/lib/database/mongoose";
  import Enrollment from "@/lib/database/model/enrollment.model";
  import Scheme from "@/lib/database/model/scheme.model";
  import User from "@/lib/database/model/user.model";
  import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
  import { Badge } from "@/components/ui/badge";
  import ClaimBenefitButton from "@/components/ClaimBenefitButton";
  import { Wallet, Calendar } from "lucide-react";

  export default async function CitizenDashboard() {
    const { userId } = await auth();
    await connectToDatabase();

    const mongoUser = await User.findOne({ clerkId: userId });
    if (!mongoUser) return null;

    // Fetch all active/approved enrollments for this citizen
    const activeEnrollments = await Enrollment.find({
      citizenId: mongoUser._id,
      status: "APPROVED",
      isVerifiedOnChain: true,
    }).populate({
      path: "schemeId",
      model: Scheme,
    });

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-6xl mx-auto p-4">
        {activeEnrollments.length > 0 ? (
          activeEnrollments.map((enrollment) => {
            const scheme = enrollment.schemeId as any;
            return (
              <Card key={enrollment._id.toString()} className="border-2 shadow-sm overflow-hidden flex flex-col">
                <CardHeader className="bg-muted/50 pb-4">
                  <div className="flex justify-between items-start">
                    <Badge variant="outline" className="bg-background font-mono text-[10px]">
                      {scheme.tokenSymbol}
                    </Badge>
                    <div className="flex items-center gap-1 text-emerald-600">
                      <span className="text-xs font-bold uppercase tracking-tighter">Verified</span>
                    </div>
                  </div>
                  <CardTitle className="text-xl mt-2 leading-tight">
                    {scheme.title}
                  </CardTitle>
                </CardHeader>

                <CardContent className="py-6 flex-1 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Wallet className="h-4 w-4" />
                      <span className="text-sm font-medium">Monthly Benefit</span>
                    </div>
                    <span className="text-lg font-bold">₹{scheme.benefitPerCitizen}</span>
                  </div>

                  <div className="flex items-center justify-between border-t pt-4">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      <span className="text-sm font-medium">Payout Cycle</span>
                    </div>
                    <span className="text-xs font-semibold uppercase">Monthly</span>
                  </div>
                </CardContent>

                <CardFooter className="bg-muted/30 border-t p-4">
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
                </CardFooter>
              </Card>
            );
          })
        ) : (
          <div className="col-span-full py-20 text-center border-2 border-dashed rounded-xl">
            <p className="text-muted-foreground">No active subsidies found. Apply for schemes to see them here.</p>
          </div>
        )}
      </div>
    );
  }