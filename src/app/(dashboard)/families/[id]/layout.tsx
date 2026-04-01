"use client";
import React, { useEffect, useState } from "react";
import EntityLayout from "@/components/layout/EntityLayout";
import { useParams } from "next/navigation";
import { getApiUrl } from "@/utils/api";
import { getTabsForEntity } from "@/utils/SchemaAdapter";
import toast from "react-hot-toast";

export default function FamilyRootLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const id = params?.id as string;
  const [familyName, setFamilyName] = useState("Loading Family Data...");
  const [status, setStatus] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [userRole, setUserRole] = useState<string | null>(null);

  const TABS = getTabsForEntity("family", id);

  const fetchFam = async () => {
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(getApiUrl(`/api/families/${id}`), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if(res.ok) {
         const data = await res.json();
         const basics = data.data?.basics || {};
         if(basics.family_name) setFamilyName(basics.family_name);
         else setFamilyName("Unnamed Family Entity");
         setStatus(data.status);
      } else {
         setFamilyName("Unnamed Family Entity");
      }
    } catch (e) {
       setFamilyName("Unnamed Family Entity");
    }
  };

  useEffect(() => {
    const role = localStorage.getItem("user_role");
    setUserRole(role);
    if(!id) return;
    fetchFam();
  }, [id]);

  const handleSubmit = async () => {
    if (!window.confirm("Are you sure you want to mark this family record as complete and submit for approval?")) return;
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(getApiUrl(`/api/families/${id}/submit`), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success("Family record submitted for approval!");
        fetchFam();
      } else {
        const err = await res.json();
        toast.error(`Submission failed: ${err.detail || "Error"}`);
      }
    } catch (e) {
      toast.error("Network error.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApprove = async () => {
    if (!window.confirm("Approve this family record for official registry?")) return;
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(getApiUrl(`/api/families/${id}/approve`), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        toast.success("Family approved successfully!");
        fetchFam();
      } else {
        const err = await res.json();
        toast.error(`Approval failed: ${err.detail || "Error"}`);
      }
    } catch (e) {
      toast.error("Network error.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = async () => {
    const reason = window.prompt("Please provide a reason for rejection (this will be seen by the coordinator):");
    if (reason === null) return; // Cancelled
    if (!reason.trim()) return toast.error("Rejection reason is required.");

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(getApiUrl(`/api/families/${id}/reject`), {
        method: 'POST',
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ reason })
      });
      if (res.ok) {
        toast.success("Family rejected with feedback.");
        fetchFam();
      } else {
        const err = await res.json();
        toast.error(`Rejection failed: ${err.detail || "Error"}`);
      }
    } catch (e) {
      toast.error("Network error.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const extraActions = (
    <div className="flex items-center gap-3">
      {(status === "DRAFT" || status === "REJECTED") && (
        <button 
          onClick={handleSubmit} 
          disabled={isSubmitting}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-lg text-sm font-bold shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-sm">publish</span>
          {isSubmitting ? "Submitting..." : status === "REJECTED" ? "Resubmit for Approval" : "Submit for Approval"}
        </button>
      )}
      {status === "SUBMITTED" && (userRole === "VERIFIER" || userRole === "SPHERE_ADMIN") && (
        <>
          <button 
            onClick={handleReject} 
            disabled={isSubmitting}
            className="bg-error/10 text-error border border-error/20 hover:bg-error hover:text-white px-5 py-2.5 rounded-lg text-sm font-black uppercase tracking-widest transition-all active:scale-95 flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">cancel</span>
            Reject
          </button>
          <button 
            onClick={handleApprove} 
            disabled={isSubmitting}
            className="bg-primary text-white hover:bg-primary-container hover:text-primary px-6 py-2.5 rounded-lg text-sm font-black uppercase tracking-widest shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">verified</span>
            Approve Entry
          </button>
        </>
      )}
    </div>
  );

  const isReadOnly = status === "SUBMITTED" || status === "APPROVED";

  return (
    <EntityLayout 
       title={familyName} 
       subtitle={`Identifier Code: ${id.split('-')[0].toUpperCase()} | Status: ${status}`}
       entityId={id} 
       tabs={TABS}
       extraActions={extraActions}
       isReadOnly={isReadOnly}
       status={status}
    >
      {children}
    </EntityLayout>
  );
}
