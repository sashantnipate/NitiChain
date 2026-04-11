import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ShieldCheck, CalendarClock, Fingerprint } from "lucide-react";

import { connectToDatabase } from "@/lib/database/mongoose";
import Scheme from "@/lib/database/model/scheme.model"; 
import User from "@/lib/database/model/user.model";
import Enrollment from "@/lib/database/model/enrollment.model";

// 🚀 NEW: Import the action to fetch the custom form
import { getApplicationForm } from "@/lib/actions/form.actions";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import ClaimBenefitButton from "@/components/ClaimBenefitButton";
import ApplySchemeButton from "@/components/ApplySchemeButton";

// Properly type params as a Promise for Next.js 15+
export default async function SchemeDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth();
  
  // Await the params
  const resolvedParams = await params;
  const { id } = resolvedParams;

  await connectToDatabase();
  
  // 🚀 NEW: Fetch scheme, user, AND the custom form template simultaneously
  const [scheme, mongoUser, formTemplate] = await Promise.all([
    Scheme.findById(id).lean(),
    User.findOne({ clerkId: userId }).lean(),
    getApplicationForm(id)
  ]);

  if (!scheme) return notFound();

  let enrollment = null;
  if (mongoUser) {
    enrollment = await Enrollment.findOne({ 
      citizenId: mongoUser._id, 
      schemeId: scheme._id 
    }).lean();
  }

  const isProfileVerified = mongoUser?.isVerified === true;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* 1. Header Navigation */}
      <header className="border-b bg-background/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center">
          <Button variant="ghost" size="sm" asChild className="gap-2 text-muted-foreground">
            <Link href="/subsidies">
              <ChevronLeft className="h-4 w-4" /> Back to Schemes
            </Link>
          </Button>
        </div>
      </header>

      {/* 2. Banner */}
      <div className="w-full h-48 md:h-64 bg-muted relative border-b">
        {scheme.coverImageUrl && (
          <Image 
            src={scheme.coverImageUrl} 
            alt="Banner" 
            fill 
            className="object-cover"
            priority
          />
        )}
      </div>

      {/* 3. Main Content Grid */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Side (8 Columns) */}
          <div className="lg:col-span-8 space-y-8">
            <div className="space-y-4">
              <Badge variant="secondary" className="rounded-sm tracking-widest uppercase text-[10px]">
                {scheme.schemeType?.replace('_', ' ')}
              </Badge>
              <h1 className="text-4xl font-bold tracking-tight">{scheme.title}</h1>
              <div className="flex gap-6 text-sm text-muted-foreground font-medium">
                <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> On-Chain Ledger</span>
                <span className="flex items-center gap-2"><CalendarClock className="h-4 w-4" /> Monthly Distribution</span>
              </div>
            </div>

            <Separator />

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="bg-muted/40 border-none shadow-none">
                <CardContent className="p-4 flex items-center gap-4">
                  <Fingerprint className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">Eligibility</p>
                    <p className="text-sm font-semibold">Biometric Verified</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-muted/40 border-none shadow-none">
                <CardContent className="p-4 flex items-center gap-4">
                  <CalendarClock className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground">Cycle</p>
                    <p className="text-sm font-semibold">Resets 1st of Month</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="prose prose-sm max-w-none text-muted-foreground">
              <h3 className="text-foreground font-bold">About this Scheme</h3>
              <div dangerouslySetInnerHTML={{ __html: scheme.description }} />
            </div>
          </div>

          {/* Right Side (4 Columns) */}
          <div className="lg:col-span-4 lg:sticky lg:top-20">
            <Card className="shadow-lg border-2">
              <CardHeader className="bg-foreground text-background text-center py-8">
                <CardDescription className="text-background/60 uppercase text-[10px] font-bold tracking-widest">
                  Monthly Allowance
                </CardDescription>
                <CardTitle className="text-5xl font-bold">
                  ₹{scheme.benefitPerCitizen}
                </CardTitle>
                <Badge variant="outline" className="mt-2 border-background/20 text-background">
                  {scheme.tokenSymbol}
                </Badge>
              </CardHeader>

              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between text-sm items-center border-b pb-3">
                  <span className="text-muted-foreground">Status</span>
                  {!enrollment && <Badge variant="secondary">Available</Badge>}
                  {enrollment?.status === 'PENDING' && <Badge variant="outline" className="text-orange-500 border-orange-200 bg-orange-50">Pending Approval</Badge>}
                  {enrollment?.isVerifiedOnChain && <Badge className="bg-emerald-500">Verified</Badge>}
                </div>

                <div className="flex justify-between text-sm items-center">
                  <span className="text-muted-foreground">Wallet</span>
                  <code className="text-[11px] bg-muted px-2 py-1 rounded">
                    {/* Safely check if mongoUser exists before slicing walletAddress */}
                    {mongoUser?.walletAddress ? `${mongoUser.walletAddress.slice(0,6)}...` : "None"}
                  </code>
                </div>
              </CardContent>

              <CardFooter className="p-6 pt-0">
                {!isProfileVerified ? (
                  <Button disabled className="w-full">Complete Profile First</Button>
                ) : !enrollment ? (
                  <ApplySchemeButton 
                    citizenClerkId={userId!}
                    citizenId={mongoUser!._id.toString()}
                    schemeId={scheme._id.toString()}
                    walletAddress={mongoUser!.walletAddress}
                    formTemplate={formTemplate} // 🚀 NEW: Pass the form template here!
                  />
                ) : enrollment.status === 'PENDING' || !enrollment.isVerifiedOnChain ? (
                  <Button disabled variant="secondary" className="w-full gap-2">
                    <ShieldCheck className="h-4 w-4" /> Identity Verification Pending
                  </Button>
                ) : (
                  <ClaimBenefitButton 
                    contractAddress={scheme.contractAddress} 
                    isVerified={true}
                    aadhaarNumber={mongoUser?.aadhaarNumber || ""} 
                    schemeId={scheme._id.toString()}
                    citizenClerkId={userId!}
                    walletAddress={mongoUser?.walletAddress || ""}
                    tokenSymbol={scheme.tokenSymbol || ""}
                    benefitAmount={scheme.benefitPerCitizen?.toString() || "0"}
                  />
                )}
              </CardFooter>
            </Card>
          </div>

        </div>
      </main>
    </div>
  );
}