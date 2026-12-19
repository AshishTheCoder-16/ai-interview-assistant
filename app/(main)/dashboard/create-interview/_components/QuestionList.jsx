import { Button } from "@/components/ui/button";
import axios from "axios";
import { Loader2Icon, Loader2 } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import QuestionListContainer from "./QuestionListContainer";
import { v4 as uuidv4 } from "uuid";
import { supabase } from "@/services/supabaseClient";

function QuestionList({ formData, onCreateLink }) {
  const [loading, setLoading] = useState(false);
  const [questionList, setQuestionList] = useState([]);
  const [user, setUser] = useState(null);
  const [saveLoading, setSaveLoading] = useState(false);

  // ✅ Get Supabase logged-in user
  useEffect(() => {
    const getUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (data?.user) {
        setUser(data.user);
      } else {
        console.error("Error fetching user:", error);
        toast.error("User not logged in!");
      }
    };
    getUser();
  }, []);

  // ✅ Generate questions when formData changes
  useEffect(() => {
    if (formData) {
      GenerateQuestionList();
    }
  }, [formData]);

  const GenerateQuestionList = async () => {
    setLoading(true);
    try {
      const result = await axios.post("/api/ai-model", {
        ...formData,
      });
      console.log("API Response:", result.data);
      setQuestionList(result.data.interviewQuestions || []);
    } catch (e) {
      console.error("Error fetching questions:", e);
      toast.error("Server Error, Try Again!");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Save interview to Supabase
  const onFinish = async () => {
    if (!user) {
      toast.error("Cannot save interview. User not logged in!");
      return;
    }

    setSaveLoading(true);
    const interview_id = uuidv4();

    try {
      const { data, error } = await supabase
        .from("interviews") // <-- Make sure your table name in Supabase is all lowercase
        .insert([
          {
            ...formData,
            questionList: questionList, // Make sure this column in Supabase is JSON type
            userEmail: user?.email || user?.user_metadata?.email,
            interview_id: interview_id,
          },
        ])
        .select();

      if (error) {
        console.error("Supabase Insert Error:", error);
        toast.error("Error saving interview: " + error.message);
      } else {
        console.log("Interview saved:", data);
        toast.success("Interview saved successfully!");
        // ✅ Call onCreateLink only after successful save
        onCreateLink(interview_id);
      }
    } catch (e) {
      console.error("Unexpected error:", e);
      toast.error("Something went wrong while saving the interview!");
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div>
      {loading && (
        <div className="p-5 bg-blue-50 rounded-xl border border-primary flex gap-5 items-center">
          <Loader2Icon className="animate-spin" />
          <div>
            <h2 className="font-medium">Generating Interview Questions</h2>
            <p className="text-primary">
              Our AI is crafting personalized questions based on your job position
            </p>
          </div>
        </div>
      )}

      {questionList.length > 0 && (
        <div>
          <QuestionListContainer questionList={questionList} />
        </div>
      )}

      <div className="flex justify-end mt-10">
        <Button onClick={onFinish} disabled={saveLoading}>
          {saveLoading && <Loader2 className="animate-spin" />}
          Create Interview Link & Finish
        </Button>
      </div>
    </div>
  );
}

export default QuestionList;
