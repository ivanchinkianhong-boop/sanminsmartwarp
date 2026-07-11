export type MessageRole = "buyer" | "seller";

export type Message = {
  id: number;
  from: MessageRole;
  text: string;
  time: string;
  read: boolean;
};

export type Conversation = {
  id: number;
  bookId: string;
  bookTitle: string;
  bookTitleCN: string;
  bookGrade: string;
  bookSubject: string;
  bookCondition: string;
  price: number | "FREE";
  coverBg: string;
  sellerName: string;
  buyerName: string;
  location: string;
  rating: number;
  messages: Message[];
};

const CONVOS_KEY = "smart_swap_conversations";

export const SEED_CONVOS: Conversation[] = [
  {
    id: 1, bookId: "1",
    bookTitle: "Mathematics Form 4 — UEC Textbook", bookTitleCN: "数学 高一",
    bookGrade: "Senior 1", bookSubject: "Mathematics", bookCondition: "Like New",
    price: 12, coverBg: "bg-blue-100", sellerName: "Huai Jin", buyerName: "Wei Xin",
    location: "Library Block", rating: 5,
    messages: [
      { id: 1, from: "buyer", text: "Hi Huai Jin! I saw your Maths Form 4 book listing. Is it still available?", time: "Mon 9:10 AM", read: true },
      { id: 2, from: "seller", text: "Yes, it's still available! All in great condition, pencil answers easily erased.", time: "Mon 9:14 AM", read: true },
      { id: 3, from: "buyer", text: "Great! Can we meet at the library after school today? Around 5pm?", time: "Mon 9:17 AM", read: true },
      { id: 4, from: "seller", text: "Sure, that works for me! I'll bring it to the reading room on the 2nd floor.", time: "Mon 9:20 AM", read: true },
      { id: 5, from: "buyer", text: "Perfect, see you then! Is RM12 the final price?", time: "Mon 9:22 AM", read: true },
      { id: 6, from: "seller", text: "Yes, RM12 is final. Bring exact change if you can 😊", time: "Mon 9:25 AM", read: true },
    ],
  },
  {
    id: 2, bookId: "3",
    bookTitle: "Biology Form 3 — Junior High", bookTitleCN: "生物 初三",
    bookGrade: "Junior 3", bookSubject: "Biology", bookCondition: "Good",
    price: "FREE", coverBg: "bg-green-100", sellerName: "Xin Yi", buyerName: "Mei Ling",
    location: "Science Block", rating: 5,
    messages: [
      { id: 1, from: "buyer", text: "Hi! I'm Mei Ling from Form 3B. I'd love to have the Biology book you listed as free!", time: "Tue 8:05 AM", read: true },
      { id: 2, from: "seller", text: "Hi Mei Ling! Sure, happy to pass it on. Are you free during recess?", time: "Tue 8:09 AM", read: true },
      { id: 3, from: "buyer", text: "Yes! Recess is at 10:30am for me. Where should we meet?", time: "Tue 8:11 AM", read: true },
      { id: 4, from: "seller", text: "Let's meet at the science block entrance. I'll be wearing a red lanyard.", time: "Tue 8:14 AM", read: true },
      { id: 5, from: "buyer", text: "Got it, thank you so much! You're really helping me out 🙏", time: "Tue 8:15 AM", read: true },
    ],
  },
  {
    id: 3, bookId: "4",
    bookTitle: "Physics Form 5 — UEC Edition", bookTitleCN: "物理 高三",
    bookGrade: "Senior 3", bookSubject: "Physics", bookCondition: "Fair",
    price: 5, coverBg: "bg-purple-100", sellerName: "Chia Quan", buyerName: "Jun Hao",
    location: "Cafeteria", rating: 3,
    messages: [
      { id: 1, from: "buyer", text: "Hey, still selling the Physics Form 5 book?", time: "Wed 1:32 PM", read: true },
      { id: 2, from: "seller", text: "Yes! It has some highlights and notes but nothing blocking the main text.", time: "Wed 1:45 PM", read: true },
      { id: 3, from: "buyer", text: "Would you take RM4? I'm a bit short on cash this week.", time: "Wed 1:48 PM", read: true },
      { id: 4, from: "seller", text: "Hmm, okay RM4.50 and we have a deal. It's basically helping both of us!", time: "Wed 1:55 PM", read: false },
    ],
  },
  {
    id: 4, bookId: "5",
    bookTitle: "Chinese Literature — 华文文学", bookTitleCN: "华文文学 高一",
    bookGrade: "Senior 1", bookSubject: "Chinese", bookCondition: "Like New",
    price: 10, coverBg: "bg-red-100", sellerName: "Ivan Chin", buyerName: "Shu Ting",
    location: "Library Block", rating: 5,
    messages: [
      { id: 1, from: "buyer", text: "你好 Ivan！请问那本华文文学还有吗？", time: "Thu 7:55 AM", read: true },
      { id: 2, from: "seller", text: "有的！书本状态非常好，我的UEC作文模板全部都在里面，很有用。", time: "Thu 8:00 AM", read: true },
      { id: 3, from: "buyer", text: "太好了！可以在图书馆交吗？放学后？", time: "Thu 8:03 AM", read: true },
      { id: 4, from: "seller", text: "可以。下午5点在图书馆一楼等你。", time: "Thu 8:06 AM", read: false },
    ],
  },
];

export function getConversations(): Conversation[] {
  try {
    const raw = localStorage.getItem(CONVOS_KEY);
    if (!raw) return SEED_CONVOS;
    return JSON.parse(raw);
  } catch { return SEED_CONVOS; }
}

export function saveConversations(convos: Conversation[]): void {
  localStorage.setItem(CONVOS_KEY, JSON.stringify(convos));
}

export function addBuyerMessage(
  bookId: string,
  bookTitle: string,
  bookTitleCN: string,
  bookSubject: string,
  bookGrade: string,
  bookCondition: string,
  price: number | "FREE",
  coverBg: string,
  sellerName: string,
  buyerName: string,
  location: string,
  rating: number,
  messageText: string,
): void {
  const convos = getConversations();
  const now = new Date();
  const time = now.toLocaleTimeString("en-MY", { hour: "2-digit", minute: "2-digit", hour12: true });
  const msg: Message = { id: Date.now(), from: "buyer", text: messageText, time: `Today ${time}`, read: false };
  const idx = convos.findIndex((c) => c.bookId === bookId && c.sellerName === sellerName);
  if (idx >= 0) {
    const updated = convos.map((c, i) => i === idx ? { ...c, messages: [...c.messages, msg] } : c);
    saveConversations(updated);
  } else {
    const newConvo: Conversation = {
      id: Date.now(), bookId, bookTitle, bookTitleCN, bookGrade, bookSubject, bookCondition,
      price, coverBg: coverBg || "bg-primary/5", sellerName, buyerName,
      location, rating, messages: [msg],
    };
    saveConversations([newConvo, ...convos]);
  }
}

const SELLER_AUTO_REPLIES = [
  "Thanks for reaching out! Yes, still available 😊",
  "Sure! When are you free to meet on campus?",
  "Great! Let's arrange a meetup. Library or canteen?",
  "Still available! Book is in great shape as described.",
  "Happy to sell! Let me know your schedule.",
];

const BUYER_AUTO_REPLIES = [
  "That sounds great, thank you!",
  "Perfect, I'll be there. Thanks!",
  "Awesome, really appreciate it!",
  "Noted! I'll see you then 👍",
  "Great, looking forward to it!",
];

export function getAutoReply(role: MessageRole): string {
  const pool = role === "seller" ? SELLER_AUTO_REPLIES : BUYER_AUTO_REPLIES;
  return pool[Math.floor(Math.random() * pool.length)];
}

export const AVATAR_KEY_PREFIX = "smart_swap_avatar_";
export function getAvatar(email: string): string | null {
  const direct = localStorage.getItem(AVATAR_KEY_PREFIX + email);
  if (direct) return direct;
  try {
    const accounts: { email: string; avatar?: string }[] = JSON.parse(
      localStorage.getItem("smart_swap_accounts") ?? "[]"
    );
    return accounts.find((a) => a.email.toLowerCase() === email.toLowerCase())?.avatar ?? null;
  } catch { return null; }
}
export function saveAvatar(email: string, base64: string): void {
  localStorage.setItem(AVATAR_KEY_PREFIX + email, base64);
}
