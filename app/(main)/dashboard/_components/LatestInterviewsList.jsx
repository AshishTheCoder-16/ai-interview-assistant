"use client";
import { Button } from "@/components/ui/button";
import { supabase } from "@/services/supabaseClient";
import { Video } from "lucide-react";
import React, { useEffect, useState } from "react";
import InterviewCard from "./InterviewCard";

function LatestInterviewsList() {
  const [interviewList, setInterviewList] = useState([]);
  const [user, setUser] = useState(null);

  // Fetch the logged-in user from Supabase
  useEffect(() => {
    const fetchUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) setUser(session.user);
    };

    fetchUser();

    // Listen for login/logout events
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) setUser(session.user);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Fetch interviews once user is available
  useEffect(() => {
    if (user) GetInterviewList();
  }, [user]);

  const GetInterviewList = async () => {
    let { data: Interviews, error } = await supabase
      .from('interviews') // make sure table name matches exactly
      .select('*')
      .eq('userEmail', user.email.trim().toLowerCase()) // normalize email
      .order('id', { ascending: false })
      .limit(6);

    if (error) console.error("Error fetching interviews:", error);

    setInterviewList(Interviews || []);
    console.log("Fetched Interviews:", Interviews);
  };

  return (
    <div className="my-5">
      <h2 className="font-bold text-2xl">Previously Created Interviews</h2>

      {interviewList.length === 0 && (
        <div className="p-5 flex flex-col gap-3 items-center mt-5">
          <Video className="h-10 w-10 text-primary" />
          <h2>You don't have any interviews created!</h2>
          <Button>+ Create New Interview</Button>
        </div>
      )}

      {interviewList.length > 0 && (
        <div className='grid grid-cols-2 mt-5 xl:grid-cols-3 gap-5'>
          {interviewList.map((interview, index) => (
            <InterviewCard interview={interview} key={index} />
          ))}
        </div>
      )}
    </div>
  );
}

export default LatestInterviewsList;
