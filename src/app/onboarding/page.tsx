'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@clerk/nextjs';

// Shadcn UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner"; 

import { completeOnboarding } from '@/lib/actions/user.actions';

export default function OnboardingForm() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  
  const [wallet, setWallet] = React.useState('');
  const [fullName, setFullName] = React.useState('');
  const [gender, setGender] = React.useState('');
  const [aadhaar, setAadhaar] = React.useState('');
  const [isWalletLocked, setIsWalletLocked] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [coords, setCoords] = React.useState({ lat: 0, lng: 0 });
  const [displayAddress, setDisplayAddress] = React.useState('');

  React.useEffect(() => {
    if (isLoaded && user) {
      if (user.fullName) setFullName(user.fullName);
      if (user.primaryWeb3Wallet?.web3Wallet) {
        setWallet(user.primaryWeb3Wallet.web3Wallet);
        setIsWalletLocked(true);
      }
    }
  }, [isLoaded, user]);

  const connectWallet = async () => {
    if (isWalletLocked) return;
    if (typeof window !== "undefined" && (window as any).ethereum) {
      try {
        const accounts = await (window as any).ethereum.request({ method: 'eth_requestAccounts' });
        setWallet(accounts[0]);
        toast.success("Wallet Connected");
      } catch (err) {
        toast.error("Wallet connection failed");
      }
    } else {
      toast.error("Please install MetaMask");
    }
  };

  const handleShareLocation = () => {
    if (!navigator.geolocation) return toast.error("Geolocation is not supported");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        toast.success("GPS Coordinates Captured");
      },
      () => toast.error("Location access denied. Please enable GPS.")
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    console.log("🚀 [1] BUTTON CLICKED! Current State:", { wallet, fullName, gender, aadhaar, coords });

    // 🚀 JS Validation
    if (!wallet) return toast.error("Please enter or connect your Web3 Wallet.");
    if (!wallet.startsWith("0x") || wallet.length !== 42) return toast.error("Please enter a valid 42-character Ethereum address.");
    if (!fullName) return toast.error("Please enter your Full Name.");
    if (!gender) return toast.error("Please select a Gender.");
    if (!aadhaar) return toast.error("Please enter your Government ID.");
    if (aadhaar.length !== 12) return toast.error("ID number must be exactly 12 digits.");
    if (!displayAddress) return toast.error("Please enter your address.");
    if (coords.lat === 0) return toast.error("Please verify your GPS location.");

    setLoading(true);

    try {
      const result = await completeOnboarding({
        clerkId: user?.id as string,
        walletAddress: wallet,
        fullName: fullName,
        aadhaarNumber: aadhaar,
        gender: gender,
        displayAddress: displayAddress,
        lat: coords.lat,
        lng: coords.lng
      });

      console.log("📥 [2] Server Response:", result);

      if (result.success) {
        toast.success("Profile created successfully!");
        router.push('/');
      } else {
        toast.error(result.error || "Something went wrong.");
      }
    } catch (error) {
      console.error("🔥 Error:", error);
      toast.error("A critical error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50/50">
      <Card className="w-full max-w-2xl border-none shadow-xl bg-white">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Citizen Registration</CardTitle>
          <CardDescription>
            Enter your official details. This information will be used for government verification.
          </CardDescription>
        </CardHeader>
        
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-6">
            
            <div className="space-y-2">
              <Label className="text-sm font-semibold">Web3 Wallet Address</Label>
              <div className="flex gap-3">
                {/* 🚀 FIX: Unlocked the input field so users can type manually */}
                <Input 
                  value={wallet} 
                  onChange={(e) => setWallet(e.target.value)}
                  placeholder="Paste 0x address or Connect..." 
                  readOnly={isWalletLocked} 
                  className={`font-mono text-sm ${isWalletLocked ? "bg-slate-50 cursor-not-allowed text-muted-foreground" : ""}`}
                />
                {!isWalletLocked ? (
                  <Button type="button" variant="outline" onClick={connectWallet} className="shrink-0">
                    {wallet ? "Connected" : "Connect MetaMask"}
                  </Button>
                ) : (
                  <Button type="button" variant="secondary" disabled className="opacity-80 shrink-0">
                    Locked 🔒
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input 
                  id="fullName" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Official Full Name" 
                />
              </div>
              <div className="space-y-2">
                <Label>Gender</Label>
                <Select value={gender} onValueChange={setGender}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="aadhaar">Government ID Number</Label>
              <Input 
                id="aadhaar" 
                value={aadhaar}
                onChange={(e) => setAadhaar(e.target.value)}
                placeholder="[ID Redacted]" 
              />
            </div>

            <div className="space-y-3 p-4 border rounded-lg bg-slate-50/50">
              <Label className="flex items-center gap-2">
                Residential Address & Location
              </Label>
              <Input 
                value={displayAddress} 
                onChange={(e) => setDisplayAddress(e.target.value)} 
                placeholder="Enter your street address" 
              />
              <Button 
                type="button" 
                variant={coords.lat !== 0 ? "default" : "secondary"}
                className={`w-full flex gap-2 ${coords.lat !== 0 ? "bg-blue-600 hover:bg-blue-700" : ""}`}
                onClick={handleShareLocation}
              >
                <span>📍</span> {coords.lat !== 0 ? "Location Verified" : "Pin Current GPS Location"}
              </Button>
            </div>

          </CardContent>

          <CardFooter>
            <Button type="submit" className="w-full h-12 text-lg" disabled={loading || !isLoaded}>
              {loading ? "Registering Profile..." : "Finalize Registration"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}