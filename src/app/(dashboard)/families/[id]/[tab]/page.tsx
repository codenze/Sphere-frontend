"use client";
import React from "react";
import { useParams } from "next/navigation";
import { EntityDataForm } from "@/components/forms/EntityDataForm";

export default function DynamicFamilyTab() {
  const params = useParams();
  const id = params?.id as string;
  const tab = params?.tab as string;

  // Reserved tabs that are not handled by the dynamic renderer
  if (tab === "members") return null; // Handled by members/page.tsx

  return <EntityDataForm entityType="family" id={id} tabId={tab} />;
}
