import type { AppNotification, Message, Relation } from "./types";

// Starting state for the demo session. Nothing here is saved anywhere.
export const initialRelations: Record<string, Relation> = {
  "arif-hossain": "connected",
  "nusrat-jahan": "connected",
  "priyanka-saha": "connected",
  "sabbir-chowdhury": "connected",
  "tasnim-rahman": "incoming",
  "shafin-karim": "incoming",
  "maliha-sultana": "incoming",
  "mahmudul-hasan": "outgoing",
  "anika-tabassum": "outgoing",
};

export const initialConversations: Record<string, Message[]> = {
  "arif-hossain": [
    { id: "m1", from: "me", text: "Arif bhai, are you free this week to go over segment trees?", time: "Yesterday, 6:12 PM" },
    { id: "m2", from: "them", text: "Sure. Thursday after the 2 PM lab works for me.", time: "Yesterday, 6:30 PM" },
    { id: "m3", from: "me", text: "Perfect, I will book a table in the library.", time: "Yesterday, 6:31 PM" },
    { id: "m4", from: "them", text: "Bring the practice set from last contest. We will start from problem C.", time: "Today, 9:48 AM" },
  ],
  "nusrat-jahan": [
    { id: "m1", from: "them", text: "I read your project report draft. The introduction is good but the method section needs clearer steps.", time: "Monday, 3:05 PM" },
    { id: "m2", from: "me", text: "Thank you! Could you mark the unclear parts?", time: "Monday, 3:20 PM" },
    { id: "m3", from: "them", text: "Done, I left comments on pages 3 and 4. Can you look at my portfolio page in return?", time: "Today, 8:15 AM" },
  ],
  "priyanka-saha": [
    { id: "m1", from: "me", text: "The club website header looks great on mobile now.", time: "Sunday, 11:02 AM" },
    { id: "m2", from: "them", text: "Thanks for fixing the menu! I will send the new colour palette tonight.", time: "Sunday, 11:40 AM" },
  ],
  "sabbir-chowdhury": [],
};

export const initialUnread: Record<string, number> = {
  "arif-hossain": 1,
  "nusrat-jahan": 1,
};

export const initialNotifications: AppNotification[] = [
  { id: "n1", type: "message", studentId: "arif-hossain", time: "Today, 9:48 AM", read: false },
  { id: "n2", type: "request", studentId: "tasnim-rahman", time: "Today, 9:10 AM", read: false },
  { id: "n3", type: "message", studentId: "nusrat-jahan", time: "Today, 8:15 AM", read: false },
  { id: "n4", type: "request", studentId: "shafin-karim", time: "Yesterday, 7:42 PM", read: false },
  { id: "n5", type: "accepted", studentId: "sabbir-chowdhury", time: "Yesterday, 2:20 PM", read: true },
  { id: "n6", type: "request", studentId: "maliha-sultana", time: "Monday, 5:30 PM", read: true },
  { id: "n7", type: "accepted", studentId: "priyanka-saha", time: "Last week", read: true },
];
