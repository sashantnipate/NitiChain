import Scheme from "@/lib/database/model/scheme.model";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, Wallet, Info } from "lucide-react";
import Link from "next/link";
import Image from "next/image"; 
import { connectToDatabase } from "@/lib/database/mongoose";

export default async function AvailableSchemesPage() {
  await connectToDatabase();
  const publishedSchemes = await Scheme.find({ status: "PUBLISHED" }).sort({ createdAt: -1 });

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-6">
      
      {/* HEADER WITH SEARCH AND FILTER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Available Schemes</h1>
          <p className="text-sm text-muted-foreground">Blockchain-verified government subsidies.</p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input 
              type="text"
              placeholder="Search schemes..." 
              className="w-full h-9 pl-9 pr-3 rounded-md border border-input bg-background text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
          <Button variant="outline" size="sm" className="h-9 gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Filter
          </Button>
        </div>
      </div>

      {/* SCHEMES LIST */}
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {publishedSchemes.map((scheme) => (
          <div key={scheme._id.toString()} className="group bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-lg transition-all flex flex-col">
            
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
                  {scheme.schemeType.replace('_', ' ')}
                </Badge>
              </div>
            </div>

            <div className="p-5 flex flex-col flex-1">
              <h2 className="text-lg font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-2 mb-2">
                {scheme.title}
              </h2>
              
              <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Benefit</p>
                  <p className="text-lg font-bold text-emerald-600">₹{scheme.benefitPerCitizen}</p>
                </div>
                
                {/* Changed to Primary Button linking to Details */}
                <Button size="sm" className="gap-2" asChild>
                  <Link href={`/subsidies/${scheme._id}`}>
                    <Info className="h-4 w-4" /> View Details
                  </Link>
                </Button>
              </div>
            </div>
            
          </div>
        ))}
      </div>
    </div>
  );
}