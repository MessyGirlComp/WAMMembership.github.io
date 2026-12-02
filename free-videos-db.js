/**
 * FREE VIDEOS DATABASE
 * ====================
 * Exactly 4 free videos shown every month to anyone who passes the age gate.
 * No login or mystery code required.
 *
 * Folders:
 *   videos/free/01.mp4 … 04.mp4
 *   thumbnails/free/01.png … 04.png
 *   gallery/free/01/ …
 */

const FREE_VIDEOS = [
  {
    id: "free-01",
    type: "free",
    number: 1,
    title: "Free Preview – Clip 1",
    creator: "Studio Name",
    description: "A free sample available to everyone this month.",
    video: "videos/free/01.mp4",
    thumb: "thumbnails/free/01.png",
    gallery: [
      "gallery/free/01/01.jpg",
      "gallery/free/01/02.jpg"
    ]
  },
  {
    id: "free-02",
    type: "free",
    number: 2,
    title: "Free Preview – Clip 2",
    creator: "Studio Name",
    description: "Another free monthly preview.",
    video: "videos/free/02.mp4",
    thumb: "thumbnails/free/02.png",
    gallery: [
      "gallery/free/02/01.jpg"
    ]
  },
  {
    id: "free-03",
    type: "free",
    number: 3,
    title: "Free Preview – Clip 3",
    creator: "Studio Name",
    description: "Free content for all visitors.",
    video: "videos/free/03.mp4",
    thumb: "thumbnails/free/03.png",
    gallery: [
      "gallery/free/03/01.jpg",
      "gallery/free/03/02.jpg"
    ]
  },
  {
    id: "free-04",
    type: "free",
    number: 4,
    title: "Free Preview – Clip 4",
    creator: "Studio Name",
    description: "Last free video for this month.",
    video: "videos/free/04.mp4",
    thumb: "thumbnails/free/04.png",
    gallery: [
      "gallery/free/04/01.jpg"
    ]
  }
];

function getFreeVideos() {
  return FREE_VIDEOS;
}

function getFreeVideoById(id) {
  return FREE_VIDEOS.find(v => v.id === id) || null;
}
