"use client";

import { useState } from "react";

export default function ReportButton({ reservationId }: { reservationId: string }) {
  const [loading, setLoading] = useState(false);

  const downloadReport = async () => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:5000/api/report/${reservationId}`, {
        method: "GET",
      });

      if (!res.ok) {
        throw new Error("Failed to fetch report");
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      // Create download link
      const link = document.createElement("a");
      link.href = url;
      link.download = "reservation_report.pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Error downloading report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={downloadReport}
      disabled={loading}
      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
    >
      {loading ? "Downloading..." : "Download Report"}
    </button>
  );
}
