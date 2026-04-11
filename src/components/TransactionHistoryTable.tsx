"use client";

import React, { useState } from "react";
import { format } from "date-fns";
import { Search, ExternalLink, Filter, ChevronDown, ChevronUp, ShieldCheck, Link as LinkIcon, Copy, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

interface TransactionHistoryProps {
  transactions: any[];
}

// 🚀 FIX: Added default fallback `transactions = []` to prevent the .filter() crash
export default function TransactionHistoryTable({ transactions = [] }: TransactionHistoryProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(id);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const formatPeriod = (periodId: number) => {
    if (!periodId) return "Unknown";
    const year = Math.floor(periodId / 100);
    const month = periodId % 100;
    const date = new Date(year, month - 1);
    return format(date, "MMMM yyyy");
  };

  // Safe filtering logic
  const filteredTransactions = transactions.filter((tx) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      tx.schemeId?.title?.toLowerCase().includes(searchLower) ||
      tx.tokenSymbol?.toLowerCase().includes(searchLower) ||
      tx.transactionHash?.toLowerCase().includes(searchLower);
    
    const matchesStatus = statusFilter === "ALL" || tx.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <Card className="shadow-sm border-2">
      <CardHeader className="border-b bg-muted/20 pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <CardTitle className="text-lg">Ledger Entries</CardTitle>
          <div className="flex items-center gap-3">
            <div className="relative w-full md:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search scheme, token, or hash..."
                className="pl-9 bg-background h-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[120px] h-9 bg-background">
                <Filter className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="SUCCESS">Success</SelectItem>
                <SelectItem value="FAILED">Failed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {filteredTransactions.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
            <Filter className="h-8 w-8 mb-3 opacity-20" />
            <p>No transactions found matching your criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow>
                  <TableHead className="w-[140px]">Timestamp</TableHead>
                  <TableHead>Scheme</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((tx) => (
                  <React.Fragment key={tx._id}>
                    {/* PRIMARY ROW */}
                    <TableRow 
                      className={`cursor-pointer hover:bg-muted/30 transition-colors ${expandedRow === tx._id ? 'bg-muted/10' : ''}`} 
                      onClick={() => setExpandedRow(expandedRow === tx._id ? null : tx._id)}
                    >
                      <TableCell className="font-medium text-xs text-muted-foreground">
                        {format(new Date(tx.createdAt), "MMM dd, yyyy")}
                        <div className="text-[10px] mt-0.5 opacity-70">
                          {format(new Date(tx.createdAt), "HH:mm:ss")}
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="font-semibold text-sm text-foreground">
                          {tx.schemeId?.title || "Unknown Scheme"}
                        </div>
                        <Badge variant="secondary" className="text-[9px] uppercase mt-1 px-1.5 py-0 rounded-sm">
                          {tx.schemeId?.schemeType?.replace('_', ' ') || 'SUBSIDY'}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-emerald-600">+{tx.amountClaimed}</span>
                          <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-emerald-200 bg-emerald-50 text-emerald-700">
                            {tx.tokenSymbol}
                          </Badge>
                        </div>
                      </TableCell>

                      <TableCell>
                        <span className="text-xs font-medium px-2 py-1 bg-stone-100 rounded text-stone-600">
                          {formatPeriod(tx.periodId)}
                        </span>
                      </TableCell>

                      <TableCell>
                        {tx.status === "SUCCESS" ? (
                          <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-200">Success</Badge>
                        ) : (
                          <Badge variant="destructive" className="bg-red-500/10 text-red-600 border-red-200">Failed</Badge>
                        )}
                      </TableCell>

                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          {expandedRow === tx._id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                      </TableCell>
                    </TableRow>

                    {/* EXPANDED BLOCK DETAILS ROW */}
                    {expandedRow === tx._id && (
                      <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                        <TableCell colSpan={6} className="p-0 border-b">
                          <div className="px-6 py-4 grid grid-cols-1 md:grid-cols-2 gap-6 border-l-2 border-emerald-500 ml-[2px]">
                            
                            {/* Left Column: Blockchain Details */}
                            <div className="space-y-4">
                              <div>
                                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest flex items-center gap-1.5 mb-1">
                                  <LinkIcon className="h-3 w-3" /> Target Wallet Address
                                </p>
                                <code className="text-xs bg-white border px-2 py-1 rounded block w-fit text-slate-700 font-mono break-all">
                                  {tx.walletAddress}
                                </code>
                              </div>
                              <div>
                                <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest flex items-center gap-1.5 mb-1">
                                  <ExternalLink className="h-3 w-3" /> Ethereum (Sepolia) Tx Hash
                                </p>
                                <div className="flex items-center gap-2">
                                  <code className="text-[11px] bg-white border px-2 py-1 rounded w-fit text-blue-600 font-mono break-all">
                                    {tx.transactionHash}
                                  </code>
                                  <a href={`https://sepolia.etherscan.io/tx/${tx.transactionHash}`} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline shrink-0">
                                    Verify
                                  </a>
                                </div>
                              </div>
                            </div>

                            {/* Right Column: Internal Ledger Hashes */}
                            <div className="space-y-4 bg-white p-3 rounded-md border shadow-sm">
                              <div>
                                <p className="text-[10px] uppercase font-bold text-emerald-600 tracking-widest flex items-center gap-1.5 mb-1">
                                  <ShieldCheck className="h-3 w-3" /> Internal Block Hash (Current)
                                </p>
                                <div className="flex items-center gap-2">
                                  <code className="text-[10px] text-slate-500 font-mono break-all line-clamp-1 flex-1">
                                    {tx.internalCurrentHash}
                                  </code>
                                  <Button variant="ghost" size="icon" className="h-5 w-5 shrink-0" onClick={() => handleCopy(tx.internalCurrentHash, tx._id + 'curr')}>
                                    {copiedHash === tx._id + 'curr' ? <CheckCircle2 className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3 text-muted-foreground" />}
                                  </Button>
                                </div>
                              </div>
                              <div>
                                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest mb-1">
                                  Linked Previous Block Hash
                                </p>
                                <div className="flex items-center gap-2">
                                  <code className="text-[10px] text-slate-400 font-mono break-all line-clamp-1 flex-1">
                                    {tx.internalPrevHash}
                                  </code>
                                  <Button variant="ghost" size="icon" className="h-5 w-5 shrink-0" onClick={() => handleCopy(tx.internalPrevHash, tx._id + 'prev')}>
                                    {copiedHash === tx._id + 'prev' ? <CheckCircle2 className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3 text-muted-foreground" />}
                                  </Button>
                                </div>
                              </div>
                            </div>

                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}