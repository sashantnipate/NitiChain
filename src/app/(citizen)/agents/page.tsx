import { connectToDatabase } from "@/lib/database/mongoose";
import Agent from "@/lib/database/model/agent.model";
import Scheme from "@/lib/database/model/scheme.model";
import CitizenAgentTable from "@/components/CitizenAgentTable";

export default async function CitizenAgentsPage() {
  await connectToDatabase();

  const agents = await Agent.find({ isActive: true })
    .populate({ 
      path: "schemeId", 
      model: Scheme, 
      select: "title tokenSymbol contractAddress" 
    })
    .lean();

  const serializedAgents = JSON.parse(JSON.stringify(agents));

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Merchant Directory</h1>
        <p className="text-muted-foreground font-medium">Verified vendors accepting NitiChain subsidy tokens.</p>
      </div>

      <CitizenAgentTable agents={serializedAgents} />
    </div>
  );
}