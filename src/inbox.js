// Upgrade the original [sender, text] demo threads without losing sent messages.
export function prepareInbox(state) {
  if (state.inboxVersion) return;
  const now = Date.now();
  const sample = (from, text, minutes, extra = {}) => ({
    from,
    text,
    time: now - minutes * 60000,
    ...extra,
  });
  const messages = {
    1: [
      sample(1, "Hey! Did you stay on campus after class?", 35),
      sample(0, "Yeah, just got out of the lab. Why?", 33),
      sample(1, "Look at the light on the main block right now", 30),
      sample(1, "", 29, { photo: "/campus.jpg", liked: true }),
      sample(0, "That’s such a good shot!", 24),
      sample(0, "Are you going on the photo walk tomorrow?", 23),
      sample(1, "Yes! Meet me outside the library at 4?", 2),
    ],
    4: [
      sample(4, "Did you get the circuit working?", 68),
      sample(0, "Yes! I’ll bring it to the lab.", 55),
    ],
    5: [sample(0, "Can you share the slides?", 113), sample(5, "Just sent them to the group!", 95)],
    6: [sample(6, "Cricket practice at 5 today", 182)],
    7: [sample(7, "Loved your latest post!", 253)],
    8: [sample(8, "See you at Tech Fest", 535)],
    9: [sample(9, "", 1510, { photo: "/e8.jpg" })],
    10: [sample(10, "Rehearsal went so well!", 2350)],
  };
  // A thread can contain newer messages sent before the upgrade was recorded.
  for (const [id, thread] of Object.entries(state.messages)) {
    messages[id] = thread.map((message, i) => {
      if (!Array.isArray(message)) return message;
      const [from, text] = message;
      return sample(from, text, Number(id) * 6 + thread.length - i);
    });
  }
  state.messages = messages;
  state.inboxVersion = 1;
}
export function preview(message) {
  return message.photo
    ? "Photo"
    : message.audio
      ? "Voice message"
      : message.sticker
        ? message.sticker
        : message.text;
}
export const online = [1, 2, 5, 7, 9];
export function age(time) {
  const minutes = Math.floor((Date.now() - time) / 60000);
  return minutes < 1
    ? "now"
    : minutes < 60
      ? minutes + "m"
      : minutes < 1440
        ? Math.floor(minutes / 60) + "h"
        : Math.floor(minutes / 1440) + "d";
}
