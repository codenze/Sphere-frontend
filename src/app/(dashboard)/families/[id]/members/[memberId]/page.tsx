"use client";
import { useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { getTabsForEntity } from "@/utils/SchemaAdapter";

export default function MemberRedirect() {
  const router = useRouter();
  const params = useParams();
  
  useEffect(() => {
    if (params?.id && params?.memberId) {
      const tabs = getTabsForEntity("member", params.id as string, params.memberId as string);
      if (tabs.length > 0) router.replace(tabs[0].href);
    }
  }, [params, router]);
  
  return null;
}
