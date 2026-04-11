"use client";

import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Lock, CheckCircle2, Loader2, AlertCircle, Timer, ShieldCheck, ChevronDown, ChevronUp } from "lucide-react";

// Import the Secure Ledger Action
import { recordSecureTransaction } from "@/lib/actions/transaction.actions";

interface ClaimButtonProps {
  contractAddress: string;
  isVerified: boolean;
  aadhaarNumber: string; 
  schemeId: string;
  citizenClerkId: string;
  walletAddress: string;
  tokenSymbol: string;
  benefitAmount: string;
}

export default function ClaimBenefitButton({ 
  contractAddress, 
  isVerified, 
  aadhaarNumber,
  schemeId,
  citizenClerkId,
  walletAddress,
  tokenSymbol,
  benefitAmount
}: ClaimButtonProps) {
  const [isClaiming, setIsClaiming] = useState(false);
  const [alreadyClaimed, setAlreadyClaimed] = useState(false);
  const [countdown, setCountdown] = useState("");
  
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [showError, setShowError] = useState(false);

  const getPeriodId = () => {
    const now = new Date();
    return now.getFullYear() * 100 + (now.getMonth() + 1);
  };

  useEffect(() => {
    const checkStatus = async () => {
      if (!window.ethereum) return;
      if (!isVerified || !aadhaarNumber || !contractAddress || contractAddress === "0x") return;

      try {
        const provider = new ethers.BrowserProvider(window.ethereum as any);
        const contractBytecode = await provider.getCode(contractAddress);
        
        if (contractBytecode === "0x") return;

        const periodId = getPeriodId();
        const minABI = ["function monthlyClaims(string, uint256) view returns (bool)"];
        const contract = new ethers.Contract(contractAddress, minABI, provider);
        
        const status = await contract.monthlyClaims(aadhaarNumber, periodId);
        setAlreadyClaimed(status);
      } catch (e) {
        console.error("❌ Claim status check failed:", e);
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

    // Fallback logic so DB never crashes if tokenSymbol is empty string
    const safeTokenSymbol = tokenSymbol || "TOKEN";
    const safeAmount = benefitAmount || "0";

    const toastId = toast.loading("Connecting to ledger...");
    setIsClaiming(true);
    setErrorDetails(null);

    try {
      const provider = new ethers.BrowserProvider(window.ethereum as any);
      
      // GUARD: Force Sepolia to avoid -32603 Network Errors
      const network = await provider.getNetwork();
      if (network.chainId !== 11155111n) {
        toast.loading("Switching to Sepolia...", { id: toastId });
        await (window.ethereum as any).request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0xaa36a7' }],
        });
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      const signer = await provider.getSigner();

      const contractBytecode = await provider.getCode(contractAddress);
      if (contractBytecode === "0x") {
        throw new Error("Contract not found. Please check your MetaMask network.");
      }

      const periodId = getPeriodId();

      const minABI = [
        "function claimBenefit(uint256 periodId) public",
        "function monthlyClaims(string aadhaarNumber, uint256 periodId) view returns (bool)"
      ];

      const contract = new ethers.Contract(contractAddress, minABI, signer);

      toast.loading("Please approve transaction in your wallet...", { id: toastId });
      const tx = await contract.claimBenefit(periodId);
      
      toast.loading("Finalizing claim on-chain...", { id: toastId });
      const receipt = await tx.wait();

      if (receipt.status === 1) {
        // 1. INSTANTLY LOCK UI
        setAlreadyClaimed(true);
        toast.success("Benefit Claimed on Blockchain!", { id: toastId });

        // 2. 🚀 AUTO-IMPORT TOKEN TO METAMASK (HAPPENS FIRST!) 🚀
        try {
          await (window.ethereum as any).request({
            method: 'wallet_watchAsset',
            params: {
              type: 'ERC20', 
              options: {
                address: contractAddress, 
                symbol: safeTokenSymbol,      
                decimals: 18,             
              },
            },
          });
          toast.success(`${safeTokenSymbol} added to MetaMask!`);
        } catch (watchError) {
          console.log("User declined token import.", watchError);
        }

        // 3. 🛡️ ISOLATED DB SAVE (If it fails, it won't break the UI anymore)
        try {
          toast.loading("Syncing to NitiChain Database...", { id: "db-sync" });
          await recordSecureTransaction({
            citizenClerkId,
            schemeId,
            walletAddress,
            transactionHash: receipt.hash,
            amountClaimed: Number(safeAmount),
            tokenSymbol: safeTokenSymbol,
            periodId
          });
          toast.success("Database Ledger Updated.", { id: "db-sync" });
        } catch (dbError: any) {
          console.error("DB_SYNC_ERROR:", dbError);
          toast.warning("Claim successful, but DB sync failed.", { id: "db-sync" });
          setErrorDetails("Database Error: " + dbError.message);
          setShowError(true);
        }

      } else {
        throw new Error("Transaction reverted by EVM.");
      }
      
    } catch (error: any) {
      console.error("❌ CLAIM_ERROR DEEP DIVE:", error);
      
      let detailedMessage = error.info?.error?.message || error.reason || error.message || JSON.stringify(error);
      let shortMessage = "Smart Contract execution reverted.";
      
      if (detailedMessage.includes("Already claimed")) shortMessage = "You have already claimed for this period.";
      else if (detailedMessage.includes("Unauthorized") || detailedMessage.includes("Not verified")) shortMessage = "Your wallet is not linked to an Identity.";
      else if (detailedMessage.includes("inactive")) shortMessage = "This scheme is currently inactive.";
      else if (detailedMessage.includes("Depleted") || detailedMessage.includes("transfer amount exceeds balance")) shortMessage = "Contract has no tokens left to pay you!";
      else if (error.code === 4001 || error.code === "ACTION_REJECTED") shortMessage = "Transaction cancelled by user.";
      else if (error.code === -32603) shortMessage = "Internal Error: Contract is likely out of funds.";
      
      toast.error(shortMessage, { id: toastId });
      setErrorDetails(detailedMessage);
      setShowError(true);
    } finally {
      setIsClaiming(false);
    }
  };

  return (
    <div className="flex w-full flex-col gap-3">
      <Button 
        onClick={handleClaim} 
        disabled={isClaiming || !isVerified || alreadyClaimed}
        variant={alreadyClaimed ? "secondary" : isVerified ? "default" : "outline"}
        className="flex h-auto w-full flex-col items-center justify-center gap-2 py-6 font-normal transition-all"
      >
        {isClaiming ? (
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Processing Claim...</span>
          </div>
        ) : alreadyClaimed ? (
          <>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" />
              <span>Claim Locked</span>
            </div>
            <span className="mt-1 flex items-center gap-1 text-[10px] uppercase tracking-widest text-muted-foreground tabular-nums">
              <Timer className="h-3 w-3" /> Next Period In: {countdown}
            </span>
          </>
        ) : isVerified ? (
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" />
            <span>Initialize Claim</span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4" />
            <span>Verification Required</span>
          </div>
        )}
      </Button>

      {errorDetails && (
        <div className="overflow-hidden rounded-md border bg-muted/30">
          <button 
            onClick={() => setShowError(!showError)}
            className="flex w-full items-center justify-between px-3 py-2 text-xs text-muted-foreground hover:bg-muted/50"
          >
            <span className="flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5" /> Transaction Log
            </span>
            {showError ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
          
          {showError && (
            <div className="max-h-32 overflow-y-auto break-all border-t p-3 text-[10px] font-mono text-muted-foreground">
              {errorDetails}
            </div>
          )}
        </div>
      )}

      {isVerified && !errorDetails && (
        <p className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-widest text-muted-foreground">
          <AlertCircle className="h-3 w-3" /> 
          Verified ID: [ID Omitted]
        </p>
      )}
    </div>
  );
}