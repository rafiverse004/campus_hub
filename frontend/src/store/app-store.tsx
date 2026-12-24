import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import {
  initialConversations,
  initialNotifications,
  initialRelations,
  initialUnread,
} from "@/data/activity";
import { initialLearn, initialProfile, initialTeach, students } from "@/data/students";
import type {
  AppNotification,
  Level,
  Message,
  MyProfile,
  Relation,
  SkillEntry,
  SkillSection,
  Student,
} from "@/data/types";

/**
 * Temporary in-memory state for the demo. Nothing is saved: a page reload
 * restores the mock data.
 *
 * Backend hand-off: every action below is the single place where a request to
 * the PHP + MySQL API belongs (the matching endpoint is noted on each one).
 * Pages only call these actions and read this state, so they need no changes.
 */
interface AppStore {
  me: MyProfile;
  updateMe: (patch: Partial<MyProfile>) => void; // PUT /api/profile

  students: Student[]; // GET /api/students
  getStudent: (id: string) => Student | undefined; // GET /api/students/{id}

  mySkills: Record<SkillSection, SkillEntry[]>; // GET /api/skills/mine
  addSkill: (section: SkillSection, entry: SkillEntry) => void; // POST /api/skills/mine
  removeSkill: (section: SkillSection, skill: string) => void; // DELETE /api/skills/mine
  setSkillLevel: (section: SkillSection, skill: string, level: Level) => void; // PUT /api/skills/mine

  relations: Record<string, Relation>; // GET /api/connections
  sendRequest: (id: string) => void; // POST /api/connections
  cancelRequest: (id: string) => void; // DELETE /api/connections/{id}
  acceptRequest: (id: string) => void; // PUT /api/connections/{id}/accept
  rejectRequest: (id: string) => void; // PUT /api/connections/{id}/reject

  conversations: Record<string, Message[]>; // GET /api/messages
  unread: Record<string, number>;
  sendMessage: (id: string, text: string) => void; // POST /api/messages/{id}
  markConversationRead: (id: string) => void; // PUT /api/messages/{id}/read

  notifications: AppNotification[]; // GET /api/notifications
  markNotificationRead: (id: string) => void; // PUT /api/notifications/{id}/read
  markAllNotificationsRead: () => void; // PUT /api/notifications/read
}

const AppStoreContext = createContext<AppStore | null>(null);

function withoutKey<T>(record: Record<string, T>, key: string): Record<string, T> {
  const next = { ...record };
  delete next[key];
  return next;
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<MyProfile>(initialProfile);
  const [mySkills, setMySkills] = useState<Record<SkillSection, SkillEntry[]>>({
    teach: initialTeach,
    learn: initialLearn,
  });
  const [relations, setRelations] = useState<Record<string, Relation>>(initialRelations);
  const [conversations, setConversations] =
    useState<Record<string, Message[]>>(initialConversations);
  const [unread, setUnread] = useState<Record<string, number>>(initialUnread);
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications);

  const updateMe = useCallback((patch: Partial<MyProfile>) => {
    setMe((prev) => ({ ...prev, ...patch }));
  }, []);

  const getStudent = useCallback((id: string) => students.find((s) => s.id === id), []);

  const addSkill = useCallback((section: SkillSection, entry: SkillEntry) => {
    setMySkills((prev) =>
      prev[section].some((s) => s.skill === entry.skill)
        ? prev
        : { ...prev, [section]: [...prev[section], entry] },
    );
  }, []);

  const removeSkill = useCallback((section: SkillSection, skill: string) => {
    setMySkills((prev) => ({ ...prev, [section]: prev[section].filter((s) => s.skill !== skill) }));
  }, []);

  const setSkillLevel = useCallback((section: SkillSection, skill: string, level: Level) => {
    setMySkills((prev) => ({
      ...prev,
      [section]: prev[section].map((s) => (s.skill === skill ? { ...s, level } : s)),
    }));
  }, []);

  const sendRequest = useCallback((id: string) => {
    setRelations((prev) => (prev[id] ? prev : { ...prev, [id]: "outgoing" }));
  }, []);

  const cancelRequest = useCallback((id: string) => {
    setRelations((prev) => (prev[id] === "outgoing" ? withoutKey(prev, id) : prev));
  }, []);

  const acceptRequest = useCallback((id: string) => {
    setRelations((prev) => (prev[id] === "incoming" ? { ...prev, [id]: "connected" } : prev));
    setConversations((prev) => (prev[id] ? prev : { ...prev, [id]: [] }));
  }, []);

  const rejectRequest = useCallback((id: string) => {
    setRelations((prev) => (prev[id] === "incoming" ? withoutKey(prev, id) : prev));
  }, []);

  const sendMessage = useCallback((id: string, text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const time = `Today, ${new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;
    setConversations((prev) => {
      const thread = prev[id] ?? [];
      return {
        ...prev,
        [id]: [...thread, { id: `m${thread.length + 1}-${Date.now()}`, from: "me", text: trimmed, time }],
      };
    });
  }, []);

  const markConversationRead = useCallback((id: string) => {
    setUnread((prev) => (prev[id] ? withoutKey(prev, id) : prev));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const value = useMemo<AppStore>(
    () => ({
      me,
      updateMe,
      students,
      getStudent,
      mySkills,
      addSkill,
      removeSkill,
      setSkillLevel,
      relations,
      sendRequest,
      cancelRequest,
      acceptRequest,
      rejectRequest,
      conversations,
      unread,
      sendMessage,
      markConversationRead,
      notifications,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      me, updateMe, getStudent, mySkills, addSkill, removeSkill, setSkillLevel, relations,
      sendRequest, cancelRequest, acceptRequest, rejectRequest, conversations, unread,
      sendMessage, markConversationRead, notifications, markNotificationRead,
      markAllNotificationsRead,
    ],
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStore {
  const store = useContext(AppStoreContext);
  if (!store) throw new Error("useAppStore must be used inside AppStoreProvider");
  return store;
}
