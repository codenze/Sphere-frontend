"use client";
import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { getTabsForEntity } from "@/utils/SchemaAdapter";

export default function FamilyRedirect() {
  const router = useRouter();
  const params = useParams();
  
  useEffect(() => {
    if (params?.id) {
      const tabs = getTabsForEntity("family", params.id as string);
      if (tabs.length > 0) router.replace(tabs[0].href);
    }
  }, [params, router]);
  
  return null;
}
