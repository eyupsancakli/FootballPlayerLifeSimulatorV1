export async function api(op: string, data: unknown) {
  const result = await fetch("/api/career?op=" + op, {
    method: "POST",
    headers: { "X-First-XI": "1", "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!result.ok) throw result.status;
  return result.json();
}
