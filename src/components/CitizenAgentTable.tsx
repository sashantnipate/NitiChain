"use client";

import { useState, useMemo } from "react";
import { ethers } from "ethers";
import { toast } from "sonner";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table"; 
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Search, Wallet, CreditCard, ExternalLink, FilterX 
} from "lucide-react";

// Minimal ERC20 ABI for transfer
const ERC20_ABI = ["function transfer(address to, uint256 amount) public returns (bool)"];

export default function CitizenAgentTable({ agents }: { agents: any[] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [tokenFilter, setTokenFilter] = useState("ALL");

  // 1. Explicitly cast as string[] to prevent TypeScript mapping errors
  const uniqueTokens = useMemo(() => {
    return Array.from(new Set(agents.map(a => a.schemeId?.tokenSymbol).filter(Boolean))) as string[];
  }, [agents]);

  // 2. Filter Logic
  const filteredData = useMemo(() => {
    return agents.filter(a => {
      const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            a.schemeId?.title.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesToken = tokenFilter === "ALL" || a.schemeId?.tokenSymbol === tokenFilter;
      return matchesSearch && matchesToken;
    });
  }, [searchTerm, tokenFilter, agents]);

  // 3. MetaMask Transaction Logic
  const handlePayment = async (agent: any) => {
    const { ethereum } = window as any;
    if (!ethereum) return toast.error("Please install MetaMask");

    // Safety check before initiating ethers
    if (!agent.schemeId?.contractAddress) {
      return toast.error("Invalid Merchant: Missing Scheme Contract Address.");
    }

    const toastId = toast.loading(`Preparing payment for ${agent.name}...`);
    
    try {
      const provider = new ethers.BrowserProvider(ethereum);
      
      // 🚀 NETWORK GUARD: Force Sepolia before payment
      const network = await provider.getNetwork();
      if (network.chainId !== 11155111n) {
        toast.loading("Switching to Sepolia...", { id: toastId });
        await ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0xaa36a7' }],
        });
        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      const signer = await provider.getSigner();
      
      const contract = new ethers.Contract(
        agent.schemeId.contractAddress, 
        ERC20_ABI, 
        signer
      );

      // Ask user for amount
      const amount = window.prompt(`Enter amount of ${agent.schemeId.tokenSymbol} to pay:`);
      if (!amount || isNaN(Number(amount))) {
          toast.dismiss(toastId);
          return;
      }

      toast.loading("Please approve transaction in MetaMask...", { id: toastId });
      const tx = await contract.transfer(agent.walletAddress, ethers.parseUnits(amount, 18));
      
      toast.loading("Transaction pending on-chain...", { id: toastId });
      await tx.wait();
      
      toast.success("Payment Successful!", { id: toastId });
    } catch (error: any) {
      console.error(error);
      
      // Better error formatting
      let errorMsg = error.reason || "Transaction failed or cancelled.";
      if (error.code === "ACTION_REJECTED" || error.code === 4001) errorMsg = "Transaction cancelled.";
      if (error.message?.includes("insufficient funds")) errorMsg = "Insufficient token balance.";

      toast.error(errorMsg, { id: toastId });
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-slate-200">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search vendor or scheme..." 
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <select 
            className="h-10 px-3 rounded-md border border-slate-200 text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
            value={tokenFilter}
            onChange={(e) => setTokenFilter(e.target.value)}
          >
            <option value="ALL">All Tokens</option>
            {uniqueTokens.map(token => (
              <option key={token} value={token}>{token}</option>
            ))}
          </select>
          
          <Button variant="ghost" size="sm" onClick={() => {setSearchTerm(""); setTokenFilter("ALL")}}>
            <FilterX className="h-4 w-4 mr-2" /> Reset
          </Button>
        </div>
      </div>

      {/* Table Area */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50">
            <TableRow>
              <TableHead>Vendor Details</TableHead>
              <TableHead>Associated Scheme</TableHead>
              <TableHead>Currency</TableHead>
              <TableHead>Wallet Address</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10 text-slate-500">
                  No matching merchants found.
                </TableCell>
              </TableRow>
            ) : (
              filteredData.map((agent) => (
                <TableRow key={agent._id}>
                  <TableCell>
                    <div className="font-bold text-slate-900">{agent.name}</div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold tracking-tighter">
                      {agent.category.replace('_', ' ')}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm font-medium text-slate-600">
                    {agent.schemeId?.title}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-emerald-50 text-emerald-700 border-emerald-100">
                      {agent.schemeId?.tokenSymbol}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <code className="text-[11px] font-mono text-slate-400">
                      {agent.walletAddress.slice(0,6)}...{agent.walletAddress.slice(-4)}
                    </code>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button 
                      size="sm" 
                      className="bg-blue-600 hover:bg-blue-700 gap-2"
                      onClick={() => handlePayment(agent)}
                    >
                      <CreditCard className="h-4 w-4" /> Pay
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}