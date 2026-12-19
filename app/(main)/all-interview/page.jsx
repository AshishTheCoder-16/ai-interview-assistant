"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/services/supabaseClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

function AllInterviewPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getAllInterviews();
  }, []);

  // ✅ Fetch all interviews with related feedback from "interview.feedback"
  const getAllInterviews = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("interview") // 👈 your main table
        .select(`
          interview_id,
          jobPosition,
          duration,
          created_at,
          feedback:interview.feedback (
            id,
            userEmail,
            feedback
          )
        `)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("❌ Supabase error:", error);
        toast.error("Failed to load interviews");
        return;
      }

      console.log("✅ Supabase data:", data);
      setInterviews(data || []);
    } catch (e) {
      console.error("Unexpected error:", e);
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  // 🌀 Loading State
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[70vh]">
        <Loader2 className="animate-spin w-6 h-6 text-blue-600" />
      </div>
    );
  }

  // 💡 UI Rendering
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-blue-700 mb-6">All Interviews</h1>

      {interviews.length === 0 ? (
        <p className="text-gray-500">No interviews found.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {interviews.map((interview, index) => (
            <Card key={index} className="shadow-md hover:shadow-lg transition">
              <CardContent className="p-6 flex flex-col gap-3">
                <h2 className="text-lg font-semibold text-gray-900">
                  {interview.jobPosition || "Untitled Position"}
                </h2>

                <div className="text-sm text-gray-500 flex flex-col gap-1">
                  <span>Duration: {interview.duration || "Not specified"}</span>
                  <span>
                    {Array.isArray(interview?.feedback)
                      ? interview.feedback.length
                      : 0}{" "}
                    Candidates
                  </span>
                  <span className="text-xs text-gray-400">
                    Created on:{" "}
                    {new Date(interview.created_at).toLocaleDateString()}
                  </span>
                </div>

                {/* 🧑‍💼 Candidate Feedback Preview */}
                {Array.isArray(interview.feedback) &&
                  interview.feedback.length > 0 && (
                    <div className="mt-3 bg-gray-50 p-3 rounded-md text-sm">
                      <h3 className="font-semibold mb-2 text-gray-700">
                        Candidate Feedback:
                      </h3>
                      {interview.feedback.map((fb, i) => (
                        <div key={i} className="border-b border-gray-200 py-1">
                          <p className="font-medium">{fb.userEmail}</p>
                          <p className="text-gray-600 text-xs">
                            {fb.feedback || "No feedback provided"}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                <Link href={`/interview/${interview.interview_id}`}>
                  <Button className="mt-3 w-full">View Interview</Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default AllInterviewPage;
