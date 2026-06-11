import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./firebase";
import i18n from "../i18n";

export type Employee = {
  docId: string;
  id: string;
  name: string;
  email: string;
  contact: string | number;
  branch: string;
  job_title: string;
  monthly_target: number;
  target_achieved: number;
  target_unit: string;
};

async function findEmployeeDoc(id: string): Promise<(Employee & { password: string }) | null> {
  const col = collection(db, "nashigold-employee-data");

  const qStr = query(col, where("id", "==", id));
  const snapStr = await getDocs(qStr);
  if (!snapStr.empty) {
    const d = snapStr.docs[0];
    return { docId: d.id, ...(d.data() as Omit<Employee, "docId"> & { password: string }) };
  }

  // Query by numeric id (legacy compat)
  const numId = Number(id);
  if (!isNaN(numId)) {
    const qNum = query(col, where("id", "==", numId));
    const snapNum = await getDocs(qNum);
    if (!snapNum.empty) {
      const d = snapNum.docs[0];
      return { docId: d.id, ...(d.data() as Omit<Employee, "docId"> & { password: string }) };
    }
  }

  return null;
}

export async function loginEmployee(id: string, password: string): Promise<Employee> {
  const emp = await findEmployeeDoc(id);
  if (!emp) throw new Error(i18n.t("errors.employeeNotFound"));
  if (emp.password !== password) throw new Error(i18n.t("errors.incorrectPassword"));
  const { password: _pw, ...safeEmp } = emp;
  return safeEmp;
}

export async function getOrCreateSession(employeeId: string, deviceUUID: string): Promise<void> {
  const ref = doc(db, "user_session_data", employeeId);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    await setDoc(ref, {
      employee_id: employeeId,
      active_device_session: deviceUUID,
      updated_at: serverTimestamp(),
    });
    return;
  }

  const data = snap.data();
  if (data.active_device_session && data.active_device_session !== deviceUUID) {
    throw new Error(i18n.t("errors.deviceConflict"));
  }

  await setDoc(
    ref,
    { active_device_session: deviceUUID, updated_at: serverTimestamp() },
    { merge: true }
  );
}

export async function logoutEmployee(employeeId: string): Promise<void> {
  const ref = doc(db, "user_session_data", employeeId);
  await setDoc(
    ref,
    { active_device_session: "", updated_at: serverTimestamp() },
    { merge: true }
  );
}

export async function updateEmployee(docId: string, field: string, value: string): Promise<void> {
  await updateDoc(doc(db, "nashigold-employee-data", docId), { [field]: value });
}
