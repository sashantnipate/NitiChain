import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { connectToDatabase } from "@/lib/database/mongoose";


import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import User from "@/lib/database/model/user.model";

export default async function UserDataPage() {
  const { userId } = await auth();
  
  await connectToDatabase();
  const mongoUser = await User.findOne({ clerkId: userId });

  if (!mongoUser) {
    redirect("/onboarding");
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Citizen Identity Data</h1>
        <p className="text-muted-foreground">Your verified records on the NitiChain network.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profile Details */}
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Official Information</CardTitle>
            <Badge variant={mongoUser.isVerified ? "default" : "secondary"}>
              {mongoUser.isVerified ? "Verified" : "Pending Approval"}
            </Badge>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Full Name</p>
                <p className="text-lg">{mongoUser.fullName}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Aadhaar</p>
                <p className="text-lg font-mono">
                   {/* Security: Masking the number */}
                  **** **** {mongoUser.aadhaarNumber.slice(-4)}
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Gender</p>
                <p className="text-lg capitalize">{mongoUser.gender.toLowerCase()}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">User ID</p>
                <p className="text-xs font-mono truncate">{mongoUser.clerkId.slice(0, 12)}...</p>
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Linked Wallet Address</p>
              <div className="bg-muted p-3 rounded-md font-mono text-sm break-all">
                {mongoUser.walletAddress}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Location Insights */}
        <Card>
          <CardHeader>
            <CardTitle>Residential Data</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Registered Address</p>
              <p className="text-sm italic">"{mongoUser.displayAddress}"</p>
            </div>
            <div className="flex items-center gap-4 pt-2">
              <div className="text-center p-2 bg-slate-100 rounded flex-1">
                <p className="text-[10px] uppercase text-muted-foreground">Lat</p>
                <p className="font-mono text-xs">{mongoUser.location.coordinates[1].toFixed(5)}</p>
              </div>
              <div className="text-center p-2 bg-slate-100 rounded flex-1">
                <p className="text-[10px] uppercase text-muted-foreground">Lng</p>
                <p className="font-mono text-xs">{mongoUser.location.coordinates[0].toFixed(5)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* System Logs */}
        <Card>
          <CardHeader>
            <CardTitle>Account Timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Registered On:</span>
                <span>{new Date(mongoUser.createdAt).toLocaleDateString()}</span>
             </div>
             <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Last Updated:</span>
                <span>{new Date(mongoUser.updatedAt).toLocaleDateString()}</span>
             </div>
             <div className="pt-4">
               <p className="text-[10px] text-center text-muted-foreground">
                 This data is cryptographically linked to your MetaMask wallet.
               </p>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}