import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db } from "./firebase";

export type Notice = {
  docId: string;
  heading: string;
  date: string;
  content: string;
};

export async function getNotices(): Promise<Notice[]> {
  const col = collection(db, "nashigold-announcements");
  const q = query(col, orderBy("date", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    docId: d.id,
    ...(d.data() as Omit<Notice, "docId">),
  }));
}
