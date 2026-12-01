"use client";
import { useEffect, useState } from "react";

export default function TestClaimPage() {
  const [result, setResult] = useState<any>(null);
  const [space, setSpace] = useState(2);

  const simulateClaim = async () => {
    // Simulate adding space 002 with a real website (GitHub)
    const claimedSpace = {
      id: space,
      number: String(space).padStart(3, "0"),
      price: 5 + (space - 1) * 5,
      status: "claimed",
      owner_name: "GitHub",
      owner_link: "https://github.com",
      owner_description: "Where the world builds software",
      owner_icon: "https://github.githubassets.com/favicons/favicon.svg",
      claimed_at: new Date().toISOString(),
    };

    const existing = JSON.parse(localStorage.getItem("claimedSpaces") || "[]");
    existing.push(claimedSpace);
    localStorage.setItem("claimedSpaces", JSON.stringify(existing));

    setResult({
      success: true,
      message: `Successfully added Space ${claimedSpace.number} to localStorage`,
      data: claimedSpace,
    });
  };

  const clearStorage = () => {
    localStorage.removeItem("claimedSpaces");
    setResult({ success: true, message: "localStorage cleared" });
  };

  const viewStorage = () => {
    const data = JSON.parse(localStorage.getItem("claimedSpaces") || "[]");
    setResult({ success: true, message: "Current localStorage", data });
  };

  return (
    <div style={{ padding: "40px", fontFamily: "system-ui" }}>
      <h1>Test Claim Flow</h1>
      <p>Use this to simulate claiming spaces with real website data</p>

      <div style={{ marginBottom: "20px" }}>
        <label style={{ marginRight: "10px" }}>
          Space Number:
          <input
            type="number"
            value={space}
            onChange={(e) => setSpace(parseInt(e.target.value))}
            min="1"
            max="100"
            style={{ marginLeft: "10px" }}
          />
        </label>
      </div>

      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <button
          onClick={simulateClaim}
          style={{
            padding: "10px 20px",
            background: "#1E7B4D",
            color: "white",
            border: "none",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Add GitHub to Space {String(space).padStart(3, "0")}
        </button>
        <button
          onClick={viewStorage}
          style={{
            padding: "10px 20px",
            background: "#101A14",
            color: "white",
            border: "none",
            cursor: "pointer",
          }}
        >
          View Storage
        </button>
        <button
          onClick={clearStorage}
          style={{
            padding: "10px 20px",
            background: "#c41e3a",
            color: "white",
            border: "none",
            cursor: "pointer",
          }}
        >
          Clear Storage
        </button>
      </div>

      {result && (
        <div
          style={{
            background: "#F5F7F3",
            border: "2px solid #101A14",
            padding: "20px",
            marginTop: "20px",
          }}
        >
          <h3>{result.message}</h3>
          <pre style={{ overflow: "auto", fontSize: "12px" }}>
            {JSON.stringify(result.data, null, 2)}
          </pre>
        </div>
      )}

      <div style={{ marginTop: "40px" }}>
        <a href="/">← Back to home</a>
        <p style={{ marginTop: "20px", color: "#56645A", fontSize: "14px" }}>
          After adding a space above, go back to home and refresh to see it on the grid.
        </p>
      </div>
    </div>
  );
}
