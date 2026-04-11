"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, Wallet, Info } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export interface SchemeCardData {
  _id: string;
  title: string;
  description: string;
  coverImageUrl?: string | null;
  schemeType: "DIRECT_TRANSFER" | "SUBSIDY" | "HEALTHCARE" | "EDUCATION" | "OTHER";
  targetAudience: string;
  benefitPerCitizen: string;
}

const schemeTypeOptions = [
  { value: "ALL", label: "All Types" },
  { value: "DIRECT_TRANSFER", label: "Direct Transfer" },
  { value: "SUBSIDY", label: "Subsidy" },
  { value: "HEALTHCARE", label: "Healthcare" },
  { value: "EDUCATION", label: "Education" },
  { value: "OTHER", label: "Other" },
];

const stripHtml = (value: string) => {
  if (!value) return "";
  return value.replace(/<[^>]+>/g, "");
};

export default function SchemeFilterList({ schemes = [] }: { schemes: SchemeCardData[] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [schemeType, setSchemeType] = useState("ALL");

  const filteredSchemes = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return schemes.filter((scheme) => {
      const matchesSearch = !normalizedSearch || [
        scheme.title,
        stripHtml(scheme.description),
        scheme.targetAudience,
      ].some((value) => value?.toLowerCase().includes(normalizedSearch));

      const matchesType = schemeType === "ALL" || scheme.schemeType === schemeType;
      return matchesSearch && matchesType;
    });
  }, [schemes, searchTerm, schemeType]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Available Schemes</h1>
          <p className="text-sm text-muted-foreground">Blockchain-verified government subsidies.</p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 min-w-0 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              type="text"
              placeholder="Search schemes..."
              className="w-full h-9 pl-9 pr-3 rounded-md border border-input bg-background text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>

          <select
            value={schemeType}
            onChange={(e) => setSchemeType(e.target.value)}
            className="h-9 rounded-md border border-input bg-background px-3 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            {schemeTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 gap-2"
            onClick={() => {
              setSearchTerm("");
              setSchemeType("ALL");
            }}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" /> Reset
          </Button>
        </div>
      </div>

      {filteredSchemes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
          <p className="text-base font-semibold text-slate-900">No schemes match your criteria.</p>
          <p className="mt-2 text-sm text-slate-500">
            Adjust your search or filter to discover available subsidies.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {filteredSchemes.map((scheme) => (
            <div key={scheme._id} className="group bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-lg transition-all flex flex-col">
              <div className="relative w-full h-48">
                {scheme.coverImageUrl ? (
                  <Image src={scheme.coverImageUrl} alt={scheme.title} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400">
                    <Wallet className="h-8 w-8 opacity-20" />
                  </div>
                )}
                <div className="absolute top-3 left-3">
                  <Badge className="bg-white/95 text-slate-900 border-none shadow-sm text-[10px] uppercase font-bold px-2 py-0.5">
                    {scheme.schemeType.replace("_", " ")}
                  </Badge>
                </div>
              </div>

              <div className="p-5 flex flex-col flex-1">
                <h2 className="text-lg font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-2 mb-2">
                  {scheme.title}
                </h2>
                <p className="text-sm leading-6 text-slate-600 line-clamp-3 mb-4">{stripHtml(scheme.description)}</p>
                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Benefit</p>
                    <p className="text-lg font-bold text-emerald-600">₹{scheme.benefitPerCitizen}</p>
                  </div>
                  <Button size="sm" className="gap-2" asChild>
                    {/* 🚀 FIX: Added backticks for template literal */}
                    <Link href={`/subsidies/${scheme._id}`}>
                      <Info className="h-4 w-4" /> View Details
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}