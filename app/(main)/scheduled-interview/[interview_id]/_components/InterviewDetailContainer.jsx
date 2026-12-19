import { Calendar, Clock } from "lucide-react";
import React from "react";
import moment from "moment";
import CandidatList from "./CandidatList";

function InterviewDetailContainer({ interviewDetail }) {
  return (
    <div className="p-6 bg-white rounded-xl shadow-md">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-xl font-bold">{interviewDetail?.jobPosition}</h2>
          <p className="text-gray-500 text-sm">{interviewDetail?.company || "Google Inc."}</p>
        </div>
        <p className="text-green-600 font-semibold text-sm">Active</p>
      </div>

      {/* Info Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        <div>
          <h2 className="text-sm text-gray-500">Duration</h2>
          <h2 className="flex items-center gap-2 font-medium text-gray-800">
            <Clock size={16} /> {interviewDetail?.duration || "30 Minutes"}
          </h2>
        </div>
        <div>
          <h2 className="text-sm text-gray-500">Created On</h2>
          <h2 className="flex items-center gap-2 font-medium text-gray-800">
            <Calendar size={16} /> {moment(interviewDetail?.created_at).format("MMM DD, YYYY")}
          </h2>
        </div>
        <div>
          <h2 className="text-sm text-gray-500">Type</h2>
          <h2 className="flex items-center gap-2 font-medium text-gray-800">
            {interviewDetail?.type ? JSON.parse(interviewDetail.type)?.[0] : "Technical"}
          </h2>
        </div>
      </div>

      {/* Job Description */}
      <div className="mb-6">
        <h2 className="font-semibold mb-2">Job Description</h2>
        <p className="text-gray-600 text-sm leading-relaxed">
          {interviewDetail?.jobDescription ||
            "We’re looking for a skilled React developer with experience in Node.js and cloud technologies."}
        </p>
      </div>

      {/* Questions */}
      <div className="mb-6">
        <h2 className="font-semibold mb-2">Interview Questions</h2>
        <div className="flex flex-col gap-2">
          {interviewDetail?.questionList?.map((item, index) => (
            <p key={index} className="text-sm text-gray-700">
              {index + 1}. {item?.question}
            </p>
          ))}
        </div>
      </div>

      {/* Candidates Section */}
      <div>
        <h2 className="font-semibold mb-2">Candidates</h2>
        <CandidatList candidatList={interviewDetail?.candidatList} />
      </div>
    </div>
  );
}

export default InterviewDetailContainer;
