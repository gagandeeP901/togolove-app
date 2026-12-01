export function statusDataFor(status: string) {
  return {
    status,
    submitted_at: status === "draft" ? null : "2026-11-30T10:15:00Z",
    reviewed_at:
      status === "draft" || status === "pending"
        ? null
        : "2026-12-01T09:00:00Z",
    rejection_reason:
      status === "rejected"
        ? "Les photos fournies ne permettent pas de vérifier votre identité."
        : null,
    can_pay: status === "approved",
  };
}

export const submitMock = {
  data: { status: "pending", submitted_at: "2026-11-30T10:15:00Z" },
};
