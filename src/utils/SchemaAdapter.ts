/**
 * Adapts the hierarchical UI_schema.json structure into a flat list of fields
 * for the DynamicFormRenderer, mirroring the logic in schema_renderer.py
 */

import UI_schema from "@/config/UI_schema.json";

export function adaptSchema(schemaNode: any, nodeId: string = "root"): any {
  if (!schemaNode || typeof schemaNode !== "object") return null;

  const field = { ...schemaNode, id: nodeId };

  // 1. Standardize Component
  let comp = field["ui:component"] || field["ui:widget"] || field.component;
  if (!comp) {
    const fType = field.type || "string";
    if (fType === "boolean") comp = "boolean";
    else if (fType === "number" || fType === "integer") comp = "number";
    else if (fType === "array") comp = "array";
    else if (fType === "object") comp = "object";
    else comp = "text";
  }

  // Map specialized widgets to standard renderer components
  if (comp === "select_member" || comp === "select-member" || comp.includes("select_member")) {
    comp = "reference";
  } else if (comp === "toggle" || field.type === "boolean" || comp === "boolean") {
    comp = "toggle";
  } else if (comp === "card-list" || comp === "linked-list") {
    comp = "array";
  } else if (comp.includes("_select") || comp.includes("-select")) {
    comp = "select";
  }

  field.component = comp;

  // 2. Handle Visibility Rules
  if (field["ui:visibleIf"]) {
    field.visibility = field["ui:visibleIf"];
  } else if (field["ui:dependsOn"]) {
    field.visibility = { field: field["ui:dependsOn"], notEquals: "" };
  }

  // 3. Recursive Adaptation for Objects (properties -> fields)
  if (field.properties) {
    const props = field.properties;
    field.fields = Object.keys(props).map((key) => adaptSchema(props[key], key)).filter(Boolean);
  }

  // 4. Handle Array Items
  if (field.component === "array" && field.items) {
    field.item = adaptSchema(field.items, `${nodeId}_item`);
  }

  return field;
}

/**
 * Extracts a flattened array of fields from a schema node's properties
 */
export function getFieldsFromProperties(schemaNode: any): any[] {
  const adapted = adaptSchema(schemaNode);
  return adapted?.fields || [];
}

/**
 * Generates dynamic tab configurations based on the schema
 */
export function getTabsForEntity(entityType: "family" | "member", id: string, memberId?: string): any[] {
  const schemaRoot: any = UI_schema;
  const tabsNode: any = entityType === "family" 
    ? schemaRoot.properties.family?.properties?.tabs?.properties 
    : schemaRoot.properties.member?.properties;
  
  if (!tabsNode) return [];

  return Object.keys(tabsNode).map(tabId => {
    const tab = tabsNode[tabId];
    const label = tab.title || tab["ui:section"] || tabId.replace(/_/g, ' ').replace(/\b\w/g, (l: any) => l.toUpperCase());
    const href = entityType === "family"
      ? `/families/${id}/${tabId}`
      : `/families/${id}/members/${memberId}/${tabId}`;
    return { id: tabId, label, href };
  });
}
