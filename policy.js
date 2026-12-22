export function evaluatePayment(request, policy) {
  const { amount, asset, recipient } = request;
  if (!Number.isFinite(amount) || amount <= 0) return { allowed: false, reason: "Invalid amount" };
  if (!policy.assets.includes(asset)) return { allowed: false, reason: "Asset not allowed" };
  if (!policy.recipients.includes(recipient)) return { allowed: false, reason: "Recipient not allowed" };
  if (amount > policy.maxAmount) return { allowed: false, reason: "Per-payment limit exceeded" };
  return { allowed: true, requiresApproval: true, reason: "Owner approval required" };
}
