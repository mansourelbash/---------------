export async function api(action: string, body: object = {}) {
  const file = body instanceof File;
  const r = await fetch("/api", {
    method: "POST",
    headers: {
      "x-athar": "1",
      "Content-Type": file ? body.type : "application/json",
    },
    body: file ? body : JSON.stringify({ action, ...body }),
  });
  const data = await r.json();
  if (data.error) throw Error(data.error);
  return data;
}
