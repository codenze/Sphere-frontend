"use client";
import React from "react";
import { useParams } from "next/navigation";
import { EntityDataForm } from "@/components/forms/EntityDataForm";

export default function DynamicMemberTab() {
  const params = useParams();
  const id = params?.id as string;
  const memberId = params?.memberId as string;
  const tab = params?.tab as string;

  return <EntityDataForm entityType="member" id={id} memberId={memberId} tabId={tab} />;
}
