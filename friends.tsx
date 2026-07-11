export type UnifiedBook = {
  id: string;
  source: "static" | "listing";
  title: string;
  titleCN: string;
  subject: string;
  grade: string;
  condition: string;
  price: number;
  isFree: boolean;
  seller: string;
  sellerGrade?: string;
  location: string;
  description: string;
  contact?: string;
  photos: string[];
  postedAt?: string;
  rating?: number;
  cover?: string;
};

export type StoredListing = {
  id: number;
  titleEN: string;
  titleCN: string;
  subject: string;
  grade: string;
  condition: string;
  isFree: boolean;
  price: string;
  description: string;
  location: string;
  contact: string;
  photos: string[];
  seller: string;
  sellerGrade: string;
  postedAt: string;
};

const U = (id: string) =>
  `https://images.unsplash.com/photo-${id}?w=400&h=300&fit=crop&auto=format&q=80`;

export const STATIC_BOOKS: UnifiedBook[] = [
  {
    id: "1", source: "static",
    title: "Mathematics Form 4 — UEC Textbook", titleCN: "数学 高一",
    subject: "Mathematics", grade: "Senior 1", condition: "Like New",
    price: 12, isFree: false, seller: "Huai Jin", location: "Library Block",
    description: "Barely used. All exercises complete but answered in pencil — easily erased. Missing no pages. Purchased at start of the year but switched to digital notes. Perfect for someone starting Senior 1.",
    photos: [U("1509228468518-180dd4864904")], rating: 5, cover: "bg-blue-100",
  },
  {
    id: "2", source: "static",
    title: "Additional Mathematics — Senior High", titleCN: "高级数学 高二",
    subject: "Mathematics", grade: "Senior 2", condition: "Good",
    price: 8, isFree: false, seller: "Shi Ying", location: "Dorm Block A",
    description: "Some pencil markings but otherwise in great shape. Very helpful notes in the margins written during revision class. Great for understanding tricky concepts.",
    photos: [U("1635070041078-e363dbe005cb")], rating: 4, cover: "bg-indigo-100",
  },
  {
    id: "3", source: "static",
    title: "Biology Form 3 — Junior High", titleCN: "生物 初三",
    subject: "Biology", grade: "Junior 3", condition: "Good",
    price: 0, isFree: true, seller: "Xin Yi", location: "Science Block",
    description: "Giving this away for free — helping a junior out. Pick up from science lab area after school. Book is in good condition with a few pencil notes that can be erased.",
    photos: [U("1530026405186-ed1f139313f8")], rating: 5, cover: "bg-green-100",
  },
  {
    id: "4", source: "static",
    title: "Physics Form 5 — UEC Edition", titleCN: "物理 高三",
    subject: "Physics", grade: "Senior 3", condition: "Fair",
    price: 5, isFree: false, seller: "Chia Quan", location: "Cafeteria",
    description: "Has some highlighting and notes — actually makes it easier to study. Cover slightly worn but all pages intact. Great value for the content inside.",
    photos: [U("1636466497217-26a8cbeaf0aa")], rating: 3, cover: "bg-purple-100",
  },
  {
    id: "5", source: "static",
    title: "Chinese Literature — 华文文学", titleCN: "华文文学 高一",
    subject: "Chinese", grade: "Senior 1", condition: "Like New",
    price: 10, isFree: false, seller: "Ivan Chin", location: "Library Block",
    description: "Excellent condition. Completed all UEC past-year essay templates inside. No marking at all. I used a separate notebook for my notes. Perfect for UEC prep.",
    photos: [U("1544716278-ca5e3f4abd8c")], rating: 5, cover: "bg-red-100",
  },
  {
    id: "6", source: "static",
    title: "Chemistry Form 4 — Complete Notes", titleCN: "化学 高一",
    subject: "Chemistry", grade: "Senior 1", condition: "Good",
    price: 0, isFree: true, seller: "Huai Jin", location: "Science Block",
    description: "Free to a good home! Handwritten notes included throughout. Helped me score A in trials. Some pen underlining on important sections.",
    photos: [U("1532187863486-abf9dbad1b69")], rating: 5, cover: "bg-yellow-100",
  },
  {
    id: "7", source: "static",
    title: "Modern Malaysian History — Sejarah", titleCN: "近代史 初二",
    subject: "History", grade: "Junior 2", condition: "Like New",
    price: 7, isFree: false, seller: "Shi Ying", location: "Dorm Block B",
    description: "Read once for exams. Clean, no markings. Comes with my handmade summary flashcards — really useful for memorisation.",
    photos: [U("1461360370896-922624d12aa1")], rating: 4, cover: "bg-amber-100",
  },
  {
    id: "8", source: "static",
    title: "English Literature & Comprehension", titleCN: "英文文学 高二",
    subject: "English", grade: "Senior 2", condition: "Good",
    price: 6, isFree: false, seller: "Xin Yi", location: "Admin Block",
    description: "Some underlining in blue pen. Great for understanding essay structures. All comprehension exercises attempted — you can see model answer approach.",
    photos: [U("1481627834876-b7833e8f5570")], rating: 4, cover: "bg-teal-100",
  },
  {
    id: "9", source: "static",
    title: "Accounts & Commerce — 商务会计", titleCN: "商务 初三",
    subject: "Commerce", grade: "Junior 3", condition: "Good",
    price: 0, isFree: true, seller: "Ivan Chin", location: "Hall Block",
    description: "Donating this — I finished my exams. Perfect for Form 3 students. Clean and complete. Includes a handwritten reference formula sheet tucked inside.",
    photos: [U("1554224155-6726b3ff858f")], rating: 5, cover: "bg-orange-100",
  },
  {
    id: "10", source: "static",
    title: "Moral Education (Pendidikan Moral)", titleCN: "道德教育 初一",
    subject: "Moral", grade: "Junior 1", condition: "Like New",
    price: 4, isFree: false, seller: "Chia Quan", location: "Library Block",
    description: "Almost unused. Straightforward subject — great for juniors starting out. All pages clean, spine unbent.",
    photos: [U("1529156069898-49953e39b3ac")], rating: 4, cover: "bg-pink-100",
  },
  {
    id: "11", source: "static",
    title: "Geography — 地理 Form 2", titleCN: "地理 初二",
    subject: "Geography", grade: "Junior 2", condition: "Fair",
    price: 3, isFree: false, seller: "Shi Ying", location: "Cafeteria",
    description: "Good content, cover has some wear from being in my bag. All pages intact and readable. A few pencil notes.",
    photos: [U("1524661135-423995f22d0b")], rating: 3, cover: "bg-cyan-100",
  },
  {
    id: "12", source: "static",
    title: "Additional Science (STEM) — Form 3", titleCN: "综合科学 初三",
    subject: "Science", grade: "Junior 3", condition: "Like New",
    price: 0, isFree: true, seller: "Huai Jin", location: "Science Block",
    description: "Passing this on for free. Includes past-year questions booklet. Help the next generation! Book is in near perfect condition.",
    photos: [U("1532094349884-543559fd2574")], rating: 5, cover: "bg-lime-100",
  },
];

export function getStoredListings(): StoredListing[] {
  try { return JSON.parse(localStorage.getItem("smart_swap_listings") ?? "[]"); } catch { return []; }
}

export function listingToUnified(l: StoredListing): UnifiedBook {
  return {
    id: String(l.id),
    source: "listing",
    title: l.titleEN,
    titleCN: l.titleCN,
    subject: l.subject,
    grade: l.grade,
    condition: l.condition,
    price: l.isFree ? 0 : Number(l.price),
    isFree: l.isFree,
    seller: l.seller,
    sellerGrade: l.sellerGrade,
    location: l.location,
    description: l.description,
    contact: l.contact,
    photos: l.photos ?? [],
    postedAt: l.postedAt,
    rating: 5,
    cover: "bg-primary/5",
  };
}

function applyOverrides(book: UnifiedBook): UnifiedBook {
  try {
    const overrides = JSON.parse(localStorage.getItem("smart_swap_book_overrides") ?? "{}") as Record<string, Partial<UnifiedBook>>;
    const o = overrides[book.id];
    if (!o) return book;
    return { ...book, ...o };
  } catch { return book; }
}

export function getBookById(id: string): UnifiedBook | null {
  const staticBook = STATIC_BOOKS.find((b) => b.id === id);
  if (staticBook) return applyOverrides(staticBook);
  const listings = getStoredListings();
  const listing = listings.find((l) => String(l.id) === id);
  if (listing) return listingToUnified(listing);
  return null;
}

export function getAllBooks(): UnifiedBook[] {
  const listings = getStoredListings();
  return [...listings.map(listingToUnified), ...STATIC_BOOKS.map(applyOverrides)];
}
