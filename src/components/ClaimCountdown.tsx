"use client";

import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Lock, CheckCircle2, Loader2, AlertCircle, Timer } from "lucide-react";

interface ClaimButtonProps {
  contractAddress: string;
  isVerified: boolean;
  aadhaarNumber: string;
}

export default function ClaimBenefitButton({ 
  contractAddress, 
  isVerified, 
  aadhaarNumber 
}: ClaimButtonProps) {
  const [isClaiming, setIsClaiming] = useState(false);
  const [alreadyClaimed, setAlreadyClaimed] = useState(false);
  const [countdown, setCountdown] = useState("");

  // Check claim status and start countdown
  useEffect(() => {
    const checkStatus = async () => {
      if (!window.ethereum || !isVerified || !aadhaarNumber) return;
      try {
        const provider = new ethers.BrowserProvider(window.ethereum as any);
        const aadhaarHash = ethers.keccak256(ethers.toUtf8Bytes(aadhaarNumber));
        const now = new Date();
        const periodId = now.getFullYear() * 100 + (now.getMonth() + 1);
        
        const minABI = ["function monthlyClaims(bytes32, uint256) view returns (bool)"];
        const contract = new ethers.Contract(contractAddress, minABI, provider);
        const status = await contract.monthlyClaims(aadhaarHash, periodId);
        setAlreadyClaimed(status);
      } catch (e) {
        console.error("Status check failed", e);
      }
    };

    const updateCountdown = () => {
      const now = new Date();
      const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
      const diff = nextMonth.getTime() - now.getTime();
      
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);
      
      setCountdown(`${d}d ${h}h ${m}m ${s}s`);
    };

    checkStatus();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [contractAddress, isVerified, aadhaarNumber]);

  const handleClaim = async () => {
    if (!isVerified || !aadhaarNumber) return toast.error("Identity Verification Required.");
    if (!window.ethereum) return toast.error("MetaMask not found.");

    const toastId = toast.loading("Connecting to NitiChain...");
    setIsClaiming(true);

    try {
      const targetChainId = '0xaa36a7';
      const currentChainId = await window.ethereum.request({ method: 'eth_chainId' });
      
      if (currentChainId !== targetChainId) {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: targetChainId }],
        });
      }

      const provider = new ethers.BrowserProvider(window.ethereum as any);
      const signer = await provider.getSigner();
      const aadhaarHash = ethers.keccak256(ethers.toUtf8Bytes(aadhaarNumber));
      const periodId = new Date().getFullYear() * 100 + (new Date().getMonth() + 1);

      const contract = new ethers.Contract(contractAddress, [
        "function claimBenefit(bytes32, uint256) public"
      ], signer);

      const tx = await contract.claimBenefit(aadhaarHash, periodId);
      toast.loading("Transaction pending...", { id: toastId });
      await tx.wait();

      toast.success("Benefit Claimed Successfully!", { id: toastId });
      setAlreadyClaimed(true);
    } catch (error: any) {
      toast.error(error.reason || "Transaction failed.", { id: toastId });
    } finally {
      setIsClaiming(false);
    }
  };

  return (
    <div className="w-full space-y-3">
      <Button 
        onClick={handleClaim} 
        disabled={isClaiming || !isVerified || alreadyClaimed}
        className={`w-full py-8 text-lg font-bold shadow-lg transition-all flex flex-col items-center justify-center gap-1 ${
          alreadyClaimed 
          ? "bg-slate-100 text-slate-400 cursor-not-allowed border-2 border-slate-200" 
          : isVerified 
          ? "bg-emerald-600 hover:bg-emerald-700 text-white" 
          : "bg-slate-200 text-slate-500 cursor-not-allowed"
        }`}
      >
        {isClaiming ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Processing...</span>
          </>
        ) : alreadyClaimed ? (
          <>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <span>Already Claimed</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400 mt-1 flex items-center gap-1">
              <Timer className="h-3 w-3" /> Next in: {countdown}
            </span>
          </>
        ) : isVerified ? (
          <>
            <CheckCircle2 className="h-5 w-5" />
            <span>Initialize Claim</span>
          </>
        ) : (
          <>
            <Lock className="h-5 w-5" />
            <span>Verify ID to Claim</span>
          </>
        )}
      </Button>

      {isVerified && (
        <p className="text-[10px] text-slate-400 text-center uppercase tracking-tighter">
          <AlertCircle className="inline h-3 w-3 mr-1" /> 
          Verified Aadhaar: [Aadhaar Redacted]
        </p>
      )}
    </div>
  );
}