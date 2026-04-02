"use client";
import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { DynamicFormRenderer } from "./DynamicFormRenderer";
import { adaptSchema } from "@/utils/SchemaAdapter";
import UI_schema from "@/config/UI_schema.json";
import { getApiUrl } from "@/utils/api";

interface EntityDataFormProps {
  entityType: "family" | "member";
  id: string;
  memberId?: string;
  tabId: string;
}

export function EntityDataForm({ entityType, id, memberId, tabId }: EntityDataFormProps) {
  const [data, setData] = useState<any>(null);
  const [fullData, setFullData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string>("DRAFT");
  const searchParams = useSearchParams();

  // Memoize schema adaptation
  const adaptedNode = useMemo(() => {
    const schemaRoot: any = UI_schema;
    let tabSchemaRaw: any = null;

    if (entityType === "family") {
      tabSchemaRaw = schemaRoot.properties.family?.properties?.tabs?.properties[tabId];
    } else {
      tabSchemaRaw = schemaRoot.properties.member?.properties[tabId];
    }
    return tabSchemaRaw ? adaptSchema(tabSchemaRaw, tabId) : null;
  }, [entityType, tabId]);

  const adaptedFields = useMemo(() => {
    if (!adaptedNode) return [];
    return [adaptedNode];
  }, [adaptedNode]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("access_token");
        const endpoint = entityType === "family"
          ? getApiUrl(`/api/families/${id}`)
          : getApiUrl(`/api/families/${id}/members/${memberId}`);

        const res = await fetch(endpoint, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.ok) {
          const fullEntity = await res.json();
          // Store both the specific tab data and the full entity data for context
          const entityDataNode = fullEntity.data || {};
          setFullData(entityDataNode);
          setStatus(fullEntity.status || "DRAFT");

          setData(entityDataNode);
        }
      } catch (e) {
        console.error("Fetch error:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [entityType, id, memberId, tabId, adaptedNode]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const token = localStorage.getItem("access_token");
      const endpoint = entityType === "family"
        ? getApiUrl(`/api/families/${id}`)
        : getApiUrl(`/api/families/${id}/members/${memberId}`);

      const payload = { data: { [tabId]: data[tabId] } };

      const res = await fetch(endpoint, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        // Optionally refresh full data
        const updated = await res.json();
        setFullData(updated.data || {});
        // Notify layout to refresh name/header
        window.dispatchEvent(new CustomEvent('entity-updated'));
      }
    } catch (e) {
      console.error("Save error:", e);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>;

  const isReadOnly = status === "SUBMITTED" || status === "APPROVED" || searchParams.get("mode") === "view";

  return (
    <div className="space-y-6">
      <DynamicFormRenderer
        schema={adaptedFields}
        initialData={data}
        rootContext={fullData}
        onChange={setData}
        isReadOnly={isReadOnly}
      />
      {!isReadOnly && (
        <div className="flex justify-end pt-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50 min-w-[120px]"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      )}
    </div>
  );
}
