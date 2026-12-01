/**
 * Turn a mongoose issue document into a plain object that can be passed from
 * server to client components. Pure, no database access.
 */

/** Convert a mongoose Map (or plain object from a lean doc) to a plain object. */
function toPlainObject(map) {
  if (map instanceof Map) return Object.fromEntries(map);
  if (map && typeof map === 'object') return map;
  return {};
}

/** Map a requirement subdoc to a client-safe object. */
function serializeRequirement(requirement) {
  return {
    ...requirement,
    _id: String(requirement._id),
    linkIds: (requirement.linkIds ?? []).map(String),
    evidence: (requirement.evidence ?? []).map((e) => ({
      ...e,
      _id: String(e._id),
      fileId: String(e.fileId),
    })),
  };
}

/** Map a lean issue doc (possibly with populated packages) to a client-safe object. */
export function toSerializable(issue) {
  return {
    ...issue,
    _id: String(issue._id),
    project: String(issue.project),
    packages: (issue.packages ?? []).map((p) =>
      typeof p === 'object' ? { ...p, _id: String(p._id) } : String(p),
    ),
    riskAttributeValues: toPlainObject(issue.riskAttributeValues),
    actionAttributeValues: toPlainObject(issue.actionAttributeValues),
    hfAttributeValues: toPlainObject(issue.hfAttributeValues),
    recommendations: (issue.recommendations ?? []).map((r) => ({
      ...r,
      _id: String(r._id),
      requirements: (r.requirements ?? []).map(serializeRequirement),
    })),
  };
}
