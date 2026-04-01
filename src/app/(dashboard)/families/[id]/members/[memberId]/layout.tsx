"use client";
import React, { useEffect, useState } from "react";
import EntityLayout from "@/components/layout/EntityLayout";
import { useParams } from "next/navigation";
import { getApiUrl } from "@/utils/api";
import { getTabsForEntity } from "@/utils/SchemaAdapter";

export default function MemberRootLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const id = params?.id as string;
  const memberId = params?.memberId as string;
  const [member, setMember] = useState<any>(null);
  const [familyStatus, setFamilyStatus] = useState<string>("DRAFT");

  const TABS = getTabsForEntity("member", id, memberId);

  const fetchMember = async () => {
    if(!memberId) return;
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(getApiUrl(`/api/families/${id}/members/${memberId}`), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if(res.ok) {
         const d = await res.json();
         setMember(d);
         // Member response might not have status, fetch family
         const fRes = await fetch(getApiUrl(`/api/families/${id}`), {
            headers: { Authorization: `Bearer ${token}` }
         });
         if (fRes.ok) {
            const fData = await fRes.json();
            setFamilyStatus(fData.status || "DRAFT");
         }
      }
    } catch (e) {
       console.error("Layout fetch error:", e);
    }
  };

  useEffect(() => {
    fetchMember();

    // Listen for updates from tabs to refresh the header name/meta
    const handleUpdate = () => fetchMember();
    window.addEventListener('entity-updated', handleUpdate);
    return () => window.removeEventListener('entity-updated', handleUpdate);
  }, [id, memberId]);

  const name = member?.full_name || "Target Record Entry";
  const gender = member?.data?.bio?.gender || member?.gender || "N/A";
  const dob = member?.data?.bio?.dob || member?.dob;
  
  let age = "N/A";
  if (dob) {
     const birthDate = new Date(dob);
     const today = new Date();
     let a = today.getFullYear() - birthDate.getFullYear();
     const m = today.getMonth() - birthDate.getMonth();
     if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) a--;
     age = a.toString();
  }

   const isReadOnly = familyStatus === "SUBMITTED" || familyStatus === "APPROVED";

   return (
     <EntityLayout 
        title={name} 
        subtitle={`| ${gender} | Age: ${age} | Registry ID: ${memberId.split('-')[0]} | Status: ${familyStatus}`}
        entityId={memberId} 
        tabs={TABS}
        isReadOnly={isReadOnly}
        status={familyStatus}
     >
       {children}
     </EntityLayout>
   );
 }
