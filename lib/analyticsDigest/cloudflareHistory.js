// Imported lazily, like in chatLog: the SDK pulls in ESM-only dependencies
const blob = () => import("@vercel/blob");

// Cloudflare's API only returns about the last week of Web Analytics data, so by the
// time the next email runs, the week before is gone. Each Monday's email saves its
// Cloudflare numbers here, one small JSON file per week, named after the week's Monday.
const PREFIX = "analytics/cloudflare";
const pathFor = (since) => `${PREFIX}/${since.slice(0, 10)}.json`;

// The numbers saved for the week starting at `since`, or null if none were saved
export async function readSavedWeek(since) {
  try {
    const { get } = await blob();
    const result = await get(pathFor(since), { access: "private", useCache: false });
    if (!result?.stream) return null;
    return JSON.parse(await new Response(result.stream).text());
  } catch (e) {
    // No file yet for that week, or no Blob store
    return null;
  }
}

export async function saveWeek(since, numbers) {
  const { put } = await blob();
  await put(pathFor(since), JSON.stringify(numbers), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}
