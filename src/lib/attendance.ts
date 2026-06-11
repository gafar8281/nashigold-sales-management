import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";
import { BRANCH_LOCATIONS, checkGeofence } from "./geofence";
import i18n from "../i18n";

export type AttendanceRecord = {
  docId: string;
  employeeId: string;
  date: string;
  dateISO: string;
  checkIn: string;
  checkOut: string;
  status: string;
};

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function formatDate(d: Date): string {
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

function formatTime(d: Date): string {
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function getCurrentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error(i18n.t("errors.geoUnsupported")));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      resolve,
      (err) => {
        switch (err.code) {
          case err.PERMISSION_DENIED:
            reject(new Error(i18n.t("errors.permissionDenied")));
            break;
          case err.POSITION_UNAVAILABLE:
            reject(new Error(i18n.t("errors.positionUnavailable")));
            break;
          case err.TIMEOUT:
            reject(new Error(i18n.t("errors.timeout")));
            break;
          default:
            reject(new Error(i18n.t("errors.unknownLocation")));
        }
      },
      { timeout: 10000, maximumAge: 0 }
    );
  });
}

export async function getRecentAttendance(employeeId: string, count = 30): Promise<AttendanceRecord[]> {
  const col = collection(db, "attendance");
  const q = query(col, where("employeeId", "==", employeeId));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ docId: d.id, ...(d.data() as Omit<AttendanceRecord, "docId">) }))
    .sort((a, b) => b.dateISO.localeCompare(a.dateISO))
    .slice(0, count);
}

export async function getTodayAttendance(employeeId: string): Promise<AttendanceRecord[]> {
  const col = collection(db, "attendance");
  const q = query(
    col,
    where("employeeId", "==", employeeId),
    where("dateISO", "==", todayISO())
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    docId: d.id,
    ...(d.data() as Omit<AttendanceRecord, "docId">),
  }));
}

export async function checkIn(employeeId: string, branch: string): Promise<AttendanceRecord> {
  if (!BRANCH_LOCATIONS[branch.toUpperCase()]) {
    throw new Error(i18n.t("errors.branchNotConfigured", { branch }));
  }

  const position = await getCurrentPosition();
  const { latitude, longitude } = position.coords;

  if (!checkGeofence(branch, latitude, longitude)) {
    throw new Error(i18n.t("errors.tooFar"));
  }

  const now = new Date();
  const dateISO = todayISO();
  const docId = `${employeeId}_${dateISO}_${Date.now()}`;

  const record: Omit<AttendanceRecord, "docId"> = {
    employeeId,
    date: formatDate(now),
    dateISO,
    checkIn: formatTime(now),
    checkOut: "",
    status: "In progress",
  };

  await setDoc(doc(db, "attendance", docId), record);
  return { docId, ...record };
}

export async function checkOut(attendanceDocId: string): Promise<void> {
  await updateDoc(doc(db, "attendance", attendanceDocId), {
    checkOut: formatTime(new Date()),
    status: "Present",
  });
}
