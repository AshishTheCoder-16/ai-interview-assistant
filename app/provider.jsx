"use client"
import { UserDetailContext } from '@/context/UserDetailContext';
import { supabase } from '@/services/supabaseClient'
import React, { useContext, useEffect, useState } from 'react'

function provider({ children }) {

    const [user,setUser]=useState();
    useEffect(()=>{
        CreateNewUser();
    },[])

    const CreateNewUser=()=>{

        supabase.auth.getUser().then(async({data:{user}})=>{
            //Check if user already exist
        let { data: Users, error } = await supabase
         .from('Users')
         .select("*")
         .eq('email', user?.email);

        console.log(Users)

        //if not the create new user
        if(Users?.length==0)
        {
            const { data, error }= await supabase.from("Users")
            .insert([
                {
                    name:user?.user_metadata?.name,
                    email:user?.email,
                    picture:user?.user_metadata?.picture
                }
            ])
            console.log(data);
            setUser(data);
            return;
        }
        setUser(Users[0]);
    })

        
}
    return (
        <UserDetailContext.Provider value={{ user, setUser}}>
            <div>{children}</div>
        </UserDetailContext.Provider>
    )
}

export default provider

export const useUser=()=>{
    const context=useContext(UserDetailContext);
    return context;
}