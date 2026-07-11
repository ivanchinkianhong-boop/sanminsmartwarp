export type Friend = {
  email: string;
  name: string;
  classGrade: string;
};

export type FriendRequest = {
  fromEmail: string;
  fromName: string;
  fromClassGrade: string;
  sentAt: string;
};

export type FriendMessage = {
  id: number;
  fromEmail: string;
  text: string;
  time: string;
  read: boolean;
};

function friendsKey(email: string) { return `smart_swap_friends_${email}`; }
function requestsKey(email: string) { return `smart_swap_freq_${email}`; }
function sentKey(email: string) { return `smart_swap_freqs_${email}`; }
function convKey(a: string, b: string) { return `smart_swap_fc_${[a, b].sort().join("|||")}`; }

export function getFriends(email: string): Friend[] {
  try { return JSON.parse(localStorage.getItem(friendsKey(email)) ?? "[]"); } catch { return []; }
}

function saveFriends(email: string, friends: Friend[]): void {
  localStorage.setItem(friendsKey(email), JSON.stringify(friends));
}

export function addFriendDirect(myEmail: string, friend: Friend): void {
  const list = getFriends(myEmail);
  if (!list.find((f) => f.email === friend.email)) {
    saveFriends(myEmail, [...list, friend]);
  }
}

export function removeFriend(myEmail: string, friendEmail: string): void {
  saveFriends(myEmail, getFriends(myEmail).filter((f) => f.email !== friendEmail));
  saveFriends(friendEmail, getFriends(friendEmail).filter((f) => f.email !== myEmail));
}

export function isFriend(myEmail: string, otherEmail: string): boolean {
  return getFriends(myEmail).some((f) => f.email === otherEmail);
}

export function getFriendRequests(email: string): FriendRequest[] {
  try { return JSON.parse(localStorage.getItem(requestsKey(email)) ?? "[]"); } catch { return []; }
}

export function getSentRequests(email: string): string[] {
  try { return JSON.parse(localStorage.getItem(sentKey(email)) ?? "[]"); } catch { return []; }
}

export function hasSentRequest(myEmail: string, toEmail: string): boolean {
  return getSentRequests(myEmail).includes(toEmail);
}

export function sendFriendRequest(toEmail: string, from: Friend): void {
  const reqs = getFriendRequests(toEmail);
  if (!reqs.find((r) => r.fromEmail === from.email)) {
    const req: FriendRequest = {
      fromEmail: from.email,
      fromName: from.name,
      fromClassGrade: from.classGrade,
      sentAt: new Date().toISOString(),
    };
    localStorage.setItem(requestsKey(toEmail), JSON.stringify([...reqs, req]));
  }
  const sent = getSentRequests(from.email);
  if (!sent.includes(toEmail)) {
    localStorage.setItem(sentKey(from.email), JSON.stringify([...sent, toEmail]));
  }
}

export function acceptFriendRequest(
  myEmail: string, myName: string, myClassGrade: string,
  req: FriendRequest,
): void {
  addFriendDirect(myEmail, { email: req.fromEmail, name: req.fromName, classGrade: req.fromClassGrade });
  addFriendDirect(req.fromEmail, { email: myEmail, name: myName, classGrade: myClassGrade });
  declineFriendRequest(myEmail, req.fromEmail);
  const sent = getSentRequests(req.fromEmail).filter((e) => e !== myEmail);
  localStorage.setItem(sentKey(req.fromEmail), JSON.stringify(sent));
}

export function declineFriendRequest(myEmail: string, fromEmail: string): void {
  const reqs = getFriendRequests(myEmail).filter((r) => r.fromEmail !== fromEmail);
  localStorage.setItem(requestsKey(myEmail), JSON.stringify(reqs));
}

export function cancelSentRequest(myEmail: string, toEmail: string): void {
  const sent = getSentRequests(myEmail).filter((e) => e !== toEmail);
  localStorage.setItem(sentKey(myEmail), JSON.stringify(sent));
  const reqs = getFriendRequests(toEmail).filter((r) => r.fromEmail !== myEmail);
  localStorage.setItem(requestsKey(toEmail), JSON.stringify(reqs));
}

export function getMessages(a: string, b: string): FriendMessage[] {
  try { return JSON.parse(localStorage.getItem(convKey(a, b)) ?? "[]"); } catch { return []; }
}

export function saveMessages(a: string, b: string, msgs: FriendMessage[]): void {
  localStorage.setItem(convKey(a, b), JSON.stringify(msgs));
}

export function markAllRead(a: string, b: string, myEmail: string): void {
  const msgs = getMessages(a, b).map((m) => ({
    ...m,
    read: m.fromEmail === myEmail ? m.read : true,
  }));
  saveMessages(a, b, msgs);
}

export function getUnreadCount(a: string, b: string, myEmail: string): number {
  return getMessages(a, b).filter((m) => m.fromEmail !== myEmail && !m.read).length;
}

export function getLastMessage(a: string, b: string): FriendMessage | null {
  const msgs = getMessages(a, b);
  return msgs[msgs.length - 1] ?? null;
}
