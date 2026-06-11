import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { type Employee, getOrCreateSession, loginEmployee, logoutEmployee } from "../lib/auth";
import { getNotices, type Notice } from "../lib/notices";
import { getRecentAttendance, getTodayAttendance, type AttendanceRecord } from "../lib/attendance";

type AuthContextValue = {
  employee: Employee | null;
  isAuthenticated: boolean;
  login: (id: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshEmployee: (updated: Partial<Employee>) => void;
  notices: Notice[];
  noticesLoading: boolean;
  todayAttendance: AttendanceRecord[];
  attendanceHistory: AttendanceRecord[];
  attendanceLoading: boolean;
  addAttendanceRecord: (record: AttendanceRecord) => void;
  updateAttendanceRecord: (docId: string, updates: Partial<AttendanceRecord>) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const SESSION_KEY = "nashi_employee";
const DEVICE_UUID_KEY = "nashi_device_uuid";

function generateUUID(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback for non-secure contexts (HTTP over LAN/port-forward)
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function getDeviceUUID(): string {
  let uuid = localStorage.getItem(DEVICE_UUID_KEY);
  if (!uuid) {
    uuid = generateUUID();
    localStorage.setItem(DEVICE_UUID_KEY, uuid);
  }
  return uuid;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [employee, setEmployee] = useState<Employee | null>(() => {
    try {
      const stored = sessionStorage.getItem(SESSION_KEY);
      return stored ? (JSON.parse(stored) as Employee) : null;
    } catch {
      return null;
    }
  });

  const [notices, setNotices] = useState<Notice[]>([]);
  const [noticesLoading, setNoticesLoading] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState<AttendanceRecord[]>([]);
  const [attendanceHistory, setAttendanceHistory] = useState<AttendanceRecord[]>([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);

  useEffect(() => {
    if (employee) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(employee));
    } else {
      sessionStorage.removeItem(SESSION_KEY);
    }
  }, [employee]);

  useEffect(() => {
    if (!employee) {
      setNotices([]);
      setTodayAttendance([]);
      setAttendanceHistory([]);
      return;
    }
    const id = employee.id.toString();
    setNoticesLoading(true);
    setAttendanceLoading(true);
    getNotices()
      .then(setNotices)
      .finally(() => setNoticesLoading(false));
    Promise.all([getTodayAttendance(id), getRecentAttendance(id)])
      .then(([today, history]) => {
        setTodayAttendance(today);
        setAttendanceHistory(history);
      })
      .finally(() => setAttendanceLoading(false));
  }, [employee?.id]);

  async function login(id: string, password: string): Promise<void> {
    const emp = await loginEmployee(id, password);
    const deviceUUID = getDeviceUUID();
    await getOrCreateSession(emp.id.toString(), deviceUUID);
    setEmployee(emp);
  }

  async function logout(): Promise<void> {
    if (employee) {
      await logoutEmployee(employee.id.toString());
    }
    setEmployee(null);
  }

  function refreshEmployee(updated: Partial<Employee>): void {
    setEmployee((prev) => (prev ? { ...prev, ...updated } : prev));
  }

  function addAttendanceRecord(record: AttendanceRecord): void {
    setTodayAttendance((prev) => [...prev, record]);
    setAttendanceHistory((prev) => [record, ...prev].slice(0, 30));
  }

  function updateAttendanceRecord(docId: string, updates: Partial<AttendanceRecord>): void {
    const apply = (r: AttendanceRecord) => (r.docId === docId ? { ...r, ...updates } : r);
    setTodayAttendance((prev) => prev.map(apply));
    setAttendanceHistory((prev) => prev.map(apply));
  }

  return (
    <AuthContext.Provider
      value={{
        employee,
        isAuthenticated: !!employee,
        login,
        logout,
        refreshEmployee,
        notices,
        noticesLoading,
        todayAttendance,
        attendanceHistory,
        attendanceLoading,
        addAttendanceRecord,
        updateAttendanceRecord,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
