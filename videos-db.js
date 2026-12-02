/**
 * VIDEO DATABASE
 * ==============
 * Monthly (exactly 6) + Mystery (exactly 8) videos.
 *
 * Folders:
 *   videos/all/01.mp4 …
 *   thumbnails/all/01.png …
 *   gallery/all/01/ …
 *
 * MONTHLY: exactly 6 videos shown to logged-in members.
 * MYSTERY: exactly 8 videos unlocked by a valid one-time code.
 */

const VIDEOS = [];

/* ---------- Monthly videos (exactly 6) ---------- */
for (let i = 1; i <= 6; i++) {
  const num = String(i).padStart(2, "0");
  VIDEOS.push({
    id: "monthly-" + num,
    type: "monthly",
    number: i,
    title: "Monthly Feature " + num,
    creator: "Studio Name",
    expires: null,
    description: "Monthly exclusive video " + num + ".",
    video: "videos/monthly/" + num + ".mp4",
    thumb: "thumbnails/monthly/" + num + ".png",
    gallery: [
      "gallery/monthly/" + num + "/01.jpg",
      "gallery/monthly/" + num + "/02.jpg"
    ]
  });
}

/* ---------- Mystery videos (exactly 8) ---------- */
for (let i = 1; i <= 8; i++) {
  const num = String(i).padStart(2, "0");
  VIDEOS.push({
    id: "mystery-" + num,
    type: "mystery",
    number: i,
    title: "Mystery Box " + num,
    creator: "Vault Creator",
    expires: null,
    description: "Unlocked with a mystery code.",
    video: "videos/mystery/" + num + ".mp4",
    thumb: "thumbnails/mystery/" + num + ".png",
    gallery: [
      "gallery/mystery/" + num + "/01.jpg",
      "gallery/mystery/" + num + "/02.jpg",
      "gallery/mystery/" + num + "/03.jpg"
    ]
  });
}

/* ---------- Helpers ---------- */

function getActiveVideos(typeFilter = null) {
  const now = new Date();
  return VIDEOS.filter(v => {
    if (typeFilter && v.type !== typeFilter) return false;
    if (!v.expires) return true;
    return new Date(v.expires + "T23:59:59") >= now;
  });
}

function getVideoById(id) {
  let v = getActiveVideos().find(x => x.id === id);
  if (v) return v;
  if (typeof getFreeVideoById === "function") {
    return getFreeVideoById(id);
  }
  return null;
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function normaliseCode(s) {
  return String(s).toUpperCase().replace(/[^A-Z0-9]/g, "");
}

const VALID_CODES = new Set((typeof CODES !== "undefined" ? CODES : []).map(normaliseCode));

/** Monthly videos – fixed list of 6 */
function getMonthlyVideosForThisMonth() {
  return getActiveVideos("monthly");
}

/** Mystery videos – fixed list of 8 */
function getMysteryVideos() {
  return getActiveVideos("mystery");
}
