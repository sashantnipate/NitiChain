export default async function PrivatePage() {
  return (
    <main style={{ padding: "2rem" }}>
      <h1 style={{ color: "darkblue" }}>Private Institution Dashboard</h1>
      <p>Operating on behalf of your registered business.</p>
      
      <div style={{ padding: "1rem", backgroundColor: "#e0e7ff", marginTop: "1rem" }}>
        <h3>Active Contracts</h3>
        <button>Submit Milestone for Payment</button>
      </div>
    </main>
  );
}