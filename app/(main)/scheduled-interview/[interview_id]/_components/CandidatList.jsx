import { Button } from "@/components/ui/button";
import React from "react";
import moment from "moment";
import { useRouter } from "next/navigation";

function CandidatList({ candidatList }) {
  const router = useRouter();

  if (!candidatList?.length) {
    return <p className="text-gray-500 text-sm">No candidates yet.</p>;
  }

  return (
    <div className="space-y-3">
      {candidatList.map((candidate, index) => (
        <div
          key={index}
          className="flex items-center justify-between bg-gray-50 border border-gray-200 p-4 rounded-lg"
        >
          <div className="flex items-center gap-3">
            <img
              src={candidate?.userImage || "/default-avatar.png"}
              alt={candidate?.userName}
              className="w-10 h-10 rounded-full object-cover"
            />
            <div>
              <h2 className="font-semibold text-gray-800">
                {candidate?.userName || "Unnamed Candidate"}
              </h2>
              <p className="text-xs text-gray-500">
                {candidate?.status === "Pending"
                  ? `Scheduled for ${moment(candidate?.scheduled_at).format("MMM DD, YYYY")}`
                  : `Completed on ${moment(candidate?.created_at).format("MMM DD, YYYY")}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {candidate?.status === "Pending" ? (
              <p className="text-yellow-600 font-medium text-sm">Pending</p>
            ) : (
              <p className="text-green-600 font-medium text-sm">Completed</p>
            )}
            <Button
              variant="outline"
              onClick={() => router.push(`/scheduled-interview/details?candidate=${candidate.id}`)}
            >
              View Report
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default CandidatList;
