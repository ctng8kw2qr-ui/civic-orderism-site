type TreeLike = {
  type?: string;
  properties?: { className?: unknown };
  children?: TreeLike[];
};

/** True when the page carries its own institutional landing/architecture body. */
export function hasInstitutionalLanding(tree: unknown): boolean {
  let found = false;
  const visit = (node: TreeLike) => {
    if (found || !node || typeof node !== "object") return;
    if (node.type === "element") {
      const cls = String(node.properties?.className ?? "");
      if (cls === "inst4" || cls.includes("inst4l")) {
        found = true;
        return;
      }
    }
    for (const child of node.children ?? []) visit(child);
  };
  visit(tree as TreeLike);
  return found;
}
