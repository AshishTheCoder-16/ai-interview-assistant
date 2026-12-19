"use client";
import React from "react";
import moment from "moment";
import { Button } from "@/components/ui/button";
import { ArrowRight, Copy, Send } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

function InterviewCard({ interview, viewDetail = false }) {
  const copyLink = () => {
    const url =
      process.env.NEXT_PUBLIC_HOST_URL + "/" + interview?.interview_id;
    navigator.clipboard.writeText(url);
    toast.success("Copied interview link to clipboard!");
  };

  const onSend = () => {
    toast.info("Send functionality coming soon!");
  };

  return (
    <div className="p-5 bg-white rounded-xl border shadow-sm hover:shadow-md transition-all duration-200">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="h-10 w-10 bg-primary/20 text-primary flex items-center justify-center font-semibold rounded-full">
          {interview?.jobPosition?.[0]?.toUpperCase() || "I"}
        </div>
        <span className="text-xs text-gray-500">
          {moment(interview?.created_at).format("DD MMM YYYY")}
        </span>
      </div>

      {/* Title & Info */}
      <h2 className="mt-3 font-semibold text-lg text-gray-800">
        {interview?.jobPosition}
      </h2>
      <div className="mt-1 flex justify-between text-sm text-gray-500">
        <span>{interview?.duration}</span>
        <span className="text-green-700 font-medium">
          {interview["interview-feedback"]?.length || 0} Candidates
        </span>
      </div>

      {/* Buttons */}
      {!viewDetail ? (
        <div className="flex gap-3 w-full mt-5">
          <Button
            variant="outline"
            className="w-1/2 flex items-center justify-center gap-2"
            onClick={copyLink}
          >
            <Copy className="h-4 w-4" />
            <span>Copy Link</span>
          </Button>
          <Button
            className="w-1/2 flex items-center justify-center gap-2"
            onClick={onSend}
          >
            <Send className="h-4 w-4" />
            <span>Send</span>
          </Button>
        </div>
      ) : (
        <Link
          href={`/scheduled-interview/${interview?.interview_id}/details`}
          className="block mt-5"
        >
          <Button
            variant="outline"
            className="w-full flex items-center justify-center gap-2"
          >
            <span>View Detail</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      )}
    </div>
  );
}

export default InterviewCard;
