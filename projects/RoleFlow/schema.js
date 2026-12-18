export const stages = ["Applied", "Interview", "Offer", "Rejected"];
export function valid(j) {
  const date = (d) =>
    /^\d{4}-\d\d-\d\d$/.test(d) &&
    isFinite(Date.parse(d)) &&
    new Date(d).toISOString().slice(0, 10) === d;
  return (
    j &&
    ["company", "role", "location", "date", "next", "notes", "status"].every(
      (k) =>
        typeof j[k] === "string" && j[k].length <= (k === "notes" ? 2000 : 100),
    ) &&
    j.role.trim() &&
    j.company.trim() &&
    date(j.date) &&
    (!j.next || date(j.next)) &&
    stages.includes(j.status) &&
    Object.keys(j).length === 7
  );
}
