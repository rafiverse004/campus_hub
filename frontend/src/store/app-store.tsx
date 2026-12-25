import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  AppNotification,
  Message,
  MessagePreview,
  MyProfile,
  Relation,
  SkillEntry,
  SkillSection,
  Student,
} from "@/data/types";
import { ApiError, apiRequest, UNAUTHORIZED_EVENT } from "@/lib/api";
import { toStudent, type DiscoverResponse } from "@/lib/students";
import { formatTime } from "@/lib/time";

interface ConnectionUser {
  request_id: number;
  user_id: number;
  full_name: string;
}

interface ConnectionsResponse {
  success: boolean;
  incoming_requests: ConnectionUser[];
  outgoing_requests: ConnectionUser[];
  connections: ConnectionUser[];
}
interface SkillsResponse {
  success: boolean;
  my_skills: {
    skill_name: string;
    skill_type: "Can Teach" | "Want to Learn";
    proficiency: SkillEntry["level"];
  }[];
}

interface ThreadResponse {
  success: boolean;
  messages: {
    message_id: number;
    sender_id: number;
    message_text: string;
    sent_ts: number;
  }[];
}

interface InboxResponse {
  success: boolean;
  conversations: {
    user_id: number;
    last_message: string | null;
    last_sender_id: number | null;
    last_sent_at: number | null;
    unread_count: number;
  }[];
}

interface NotificationsResponse {
  success: boolean;
  notifications: {
    notification_id: number;
    notification_type: "Connection Request" | "Accepted Request" | "New Message";
    message: string;
    is_read: number | boolean;
    created_ts: number;
  }[];
}

const NOTIFICATION_TYPES = {
  "Connection Request": "request",
  "Accepted Request": "accepted",
  "New Message": "message",
} as const;

interface ProfileResponse {
  success: boolean;
  profile: {
    user_id: number;
    student_id: string;
    full_name: string;
    email: string;
    profile_picture: string | null;
    department_name: string;
    semester: number;
    bio: string | null;
    github_link: string | null;
    availability: MyProfile["availability"];
    role: "Student" | "Admin";
  };
}

export type SessionStatus = "loading" | "authed" | "guest" | "error";

const emptyProfile: MyProfile = {
  name: "",
  studentId: "",
  email: "",
  department: "",
  semester: 1,
  availability: "Available",
  bio: "",
  github: "",
  avatar: "",
};

interface AppStore {
  session: SessionStatus;
  role: "Student" | "Admin" | null;
  refreshSession: () => Promise<"Student" | "Admin" | null>;
  signOut: () => Promise<void>;

  me: MyProfile;
  updateMe: (patch: Partial<MyProfile>) => void;

  students: Student[];
  studentsLoaded: boolean;
  getStudent: (id: string) => Student | undefined;

  mySkills: Record<SkillSection, SkillEntry[]>;

  relations: Record<string, Relation>;
  requestIds: Record<string, number>;
  loadConnections: () => Promise<void>;
  sendRequest: (id: string) => Promise<void>;
  cancelRequest: (id: string) => Promise<void>;
  acceptRequest: (id: string) => Promise<void>;
  rejectRequest: (id: string) => Promise<void>;

  previews: Record<string, MessagePreview>;
  threads: Record<string, Message[]>;
  unread: Record<string, number>;
  loadInbox: () => Promise<void>;
  loadThread: (id: string) => Promise<void>;
  sendMessage: (id: string, text: string) => Promise<void>;

  notifications: AppNotification[];
  loadNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
}

const AppStoreContext = createContext<AppStore | null>(null);

function withoutKey<T>(record: Record<string, T>, key: string): Record<string, T> {
  const next = { ...record };
  delete next[key];
  return next;
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SessionStatus>("loading");
  const [me, setMe] = useState<MyProfile>(emptyProfile);
  const [role, setRole] = useState<"Student" | "Admin" | null>(null);

  const [mySkills, setMySkills] = useState<Record<SkillSection, SkillEntry[]>>({
    teach: [],
    learn: [],
  });

  const [relations, setRelations] = useState<Record<string, Relation>>({});
  const [requestIds, setRequestIds] = useState<Record<string, number>>({});

  const [previews, setPreviews] = useState<Record<string, MessagePreview>>({});
  const [threads, setThreads] = useState<Record<string, Message[]>>({});
  const [unread, setUnread] = useState<Record<string, number>>({});
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [studentsLoaded, setStudentsLoaded] = useState(false);

  const updateMe = useCallback((patch: Partial<MyProfile>) => {
    setMe((prev) => ({ ...prev, ...patch }));
  }, []);

  const getStudent = useCallback(
    (id: string) => students.find((s) => s.id === id),
    [students],
  );

  // LOAD STUDENTS, CONNECTIONS AND MY SKILLS FROM BACKEND
  const loadConnections = useCallback(async () => {
    const [directory, data, skills] = await Promise.all([
      apiRequest<DiscoverResponse>("students/discover.php"),
      apiRequest<ConnectionsResponse>("connections/index.php"),
      apiRequest<SkillsResponse>("skills/index.php"),
    ]);

    const skillsOfType = (type: "Can Teach" | "Want to Learn") =>
      skills.my_skills
        .filter((s) => s.skill_type === type)
        .map((s) => ({ skill: s.skill_name, level: s.proficiency }));

    setMySkills({ teach: skillsOfType("Can Teach"), learn: skillsOfType("Want to Learn") });
    setStudents(directory.students.map(toStudent));
    setStudentsLoaded(true);

    const nextRelations: Record<string, Relation> = {};
    const nextRequestIds: Record<string, number> = {};

    data.incoming_requests.forEach((request) => {
      const id = String(request.user_id);
      nextRelations[id] = "incoming";
      nextRequestIds[id] = Number(request.request_id);
    });

    data.outgoing_requests.forEach((request) => {
      const id = String(request.user_id);
      nextRelations[id] = "outgoing";
      nextRequestIds[id] = Number(request.request_id);
    });

    data.connections.forEach((connection) => {
      nextRelations[String(connection.user_id)] = "connected";
    });

    setRelations(nextRelations);
    setRequestIds(nextRequestIds);
  }, []);

  // SESSION: the PHP session cookie is the source of truth, so ask the backend who is signed in.
  const clearSession = useCallback(() => {
    setSession("guest");
    setRole(null);
    setMe(emptyProfile);
    setMySkills({ teach: [], learn: [] });
    setRelations({});
    setRequestIds({});
    setStudents([]);
    setStudentsLoaded(false);
    setPreviews({});
    setThreads({});
    setUnread({});
    setNotifications([]);
    newestNotification.current = 0;
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const { profile } = await apiRequest<ProfileResponse>("students/profile.php");

      setMe({
        userId: String(profile.user_id),
        name: profile.full_name,
        studentId: profile.student_id,
        email: profile.email,
        department: profile.department_name,
        semester: Number(profile.semester),
        availability: profile.availability,
        bio: profile.bio ?? "",
        github: profile.github_link ?? "",
        avatar: profile.profile_picture ?? "",
      });
      setRole(profile.role);
      setSession("authed");

      return profile.role;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearSession();
      } else {
        console.error("Failed to check the session:", error);
        setSession("error");
      }
      return null;
    }
  }, [clearSession]);

  const signOut = useCallback(async () => {
    await apiRequest("auth/logout.php", { method: "POST" });
    clearSession();
  }, [clearSession]);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, clearSession);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, clearSession);
  }, [clearSession]);

  // SEND REQUEST
  const sendRequest = useCallback(
    async (id: string) => {
      await apiRequest("connections/requests.php", {
        method: "POST",
        body: JSON.stringify({
          action: "send",
          receiver_id: Number(id),
        }),
      });

      await loadConnections();
    },
    [loadConnections],
  );

  // CANCEL SENT REQUEST
  const cancelRequest = useCallback(
    async (id: string) => {
      const requestId = requestIds[id];

      if (!requestId) {
        throw new Error("Connection request ID not found");
      }

      await apiRequest("connections/requests.php", {
        method: "POST",
        body: JSON.stringify({
          action: "cancel",
          request_id: requestId,
        }),
      });

      await loadConnections();
    },
    [requestIds, loadConnections],
  );

  // ACCEPT REQUEST
  const acceptRequest = useCallback(
    async (id: string) => {
      const requestId = requestIds[id];

      if (!requestId) {
        throw new Error("Connection request ID not found");
      }

      await apiRequest("connections/requests.php", {
        method: "POST",
        body: JSON.stringify({
          action: "accept",
          request_id: requestId,
        }),
      });

      await loadConnections();
    },
    [requestIds, loadConnections],
  );

  // REJECT REQUEST
  const rejectRequest = useCallback(
    async (id: string) => {
      const requestId = requestIds[id];

      if (!requestId) {
        throw new Error("Connection request ID not found");
      }

      await apiRequest("connections/requests.php", {
        method: "POST",
        body: JSON.stringify({
          action: "reject",
          request_id: requestId,
        }),
      });

      await loadConnections();
    },
    [requestIds, loadConnections],
  );

  // MESSAGES
  const loadInbox = useCallback(async () => {
    const data = await apiRequest<InboxResponse>("messages/index.php");

    const nextPreviews: Record<string, MessagePreview> = {};
    const nextUnread: Record<string, number> = {};

    data.conversations.forEach((c) => {
      const id = String(c.user_id);
      if (Number(c.unread_count) > 0) nextUnread[id] = Number(c.unread_count);
      if (c.last_message !== null) {
        nextPreviews[id] = {
          from: Number(c.last_sender_id) === c.user_id ? "them" : "me",
          text: c.last_message,
          time: formatTime(Number(c.last_sent_at)),
          at: Number(c.last_sent_at),
        };
      }
    });

    setPreviews(nextPreviews);
    setUnread(nextUnread);
  }, []);

  // Opening a thread also marks its messages as read on the server.
  const loadThread = useCallback(async (id: string) => {
    const data = await apiRequest<ThreadResponse>(
      `messages/index.php?user_id=${encodeURIComponent(id)}`,
    );

    setThreads((prev) => ({
      ...prev,
      [id]: data.messages.map((m) => ({
        id: String(m.message_id),
        from: String(m.sender_id) === id ? "them" : "me",
        text: m.message_text,
        time: formatTime(Number(m.sent_ts)),
      })),
    }));
    setUnread((prev) => (prev[id] ? withoutKey(prev, id) : prev));
  }, []);

  const sendMessage = useCallback(
    async (id: string, text: string) => {
      await apiRequest("messages/index.php", {
        method: "POST",
        body: JSON.stringify({ receiver_id: Number(id), message_text: text.trim() }),
      });

      // The message is saved; a failed refresh must not look like a failed send.
      await Promise.all([loadThread(id), loadInbox()]).catch((error) => {
        console.error("Failed to refresh messages:", error);
      });
    },
    [loadThread, loadInbox],
  );

  // NOTIFICATIONS
  const newestNotification = useRef(0);

  const loadNotifications = useCallback(async () => {
    const data = await apiRequest<NotificationsResponse>("notifications/index.php");

    setNotifications(
      data.notifications.map((n) => ({
        id: String(n.notification_id),
        type: NOTIFICATION_TYPES[n.notification_type],
        text: n.message,
        time: formatTime(Number(n.created_ts)),
        read: Boolean(Number(n.is_read)),
      })),
    );

    // Something new arrived, so requests and connections may have changed too.
    const newest = Math.max(0, ...data.notifications.map((n) => Number(n.notification_id)));
    if (newest > newestNotification.current) {
      newestNotification.current = newest;
      await loadConnections();
    }
  }, [loadConnections]);

  const markNotificationRead = useCallback(async (id: string) => {
    await apiRequest("notifications/index.php", {
      method: "POST",
      body: JSON.stringify({ action: "mark_read", notification_id: Number(id) }),
    });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    await apiRequest("notifications/index.php", {
      method: "POST",
      body: JSON.stringify({ action: "mark_all_read" }),
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const value = useMemo<AppStore>(
    () => ({
      session,
      role,
      refreshSession,
      signOut,
      me,
      updateMe,
      students,
      studentsLoaded,
      getStudent,
      mySkills,
      relations,
      requestIds,
      loadConnections,
      sendRequest,
      cancelRequest,
      acceptRequest,
      rejectRequest,
      previews,
      threads,
      unread,
      loadInbox,
      loadThread,
      sendMessage,
      notifications,
      loadNotifications,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      session,
      role,
      refreshSession,
      signOut,
      me,
      updateMe,
      students,
      studentsLoaded,
      getStudent,
      mySkills,
      relations,
      requestIds,
      loadConnections,
      sendRequest,
      cancelRequest,
      acceptRequest,
      rejectRequest,
      previews,
      threads,
      unread,
      loadInbox,
      loadThread,
      sendMessage,
      notifications,
      loadNotifications,
      markNotificationRead,
      markAllNotificationsRead,
    ],
  );

  return (
    <AppStoreContext.Provider value={value}>
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore(): AppStore {
  const store = useContext(AppStoreContext);

  if (!store) {
    throw new Error("useAppStore must be used inside AppStoreProvider");
  }

  return store;
}