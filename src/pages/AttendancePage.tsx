import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { checkIn, checkOut, type AttendanceRecord } from "../lib/attendance";
import { statusKey } from "../lib/status";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Skeleton } from "../components/ui/skeleton";
import { ClockIcon, LogInIcon, LogOutIcon } from "lucide-react";

type ShiftState = "not-started" | "checked-in" | "checked-out";

const PAGE_SIZE = 10;

export default function AttendancePage() {
  const { employee, todayAttendance, attendanceHistory, attendanceLoading, addAttendanceRecord, updateAttendanceRecord } = useAuth();
  const { t } = useTranslation();
  const [shiftState, setShiftState] = useState<ShiftState>("not-started");
  const [openShift, setOpenShift] = useState<AttendanceRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [historyRecords, setHistoryRecords] = useState<AttendanceRecord[]>([]);
  const [historyPage, setHistoryPage] = useState(1);

  // Seed local state from preloaded context data once it's ready
  useEffect(() => {
    if (attendanceLoading) return;
    setHistoryRecords(attendanceHistory);
    const open = todayAttendance.find((r) => r.status === "In progress");
    if (open) {
      setOpenShift(open);
      setShiftState("checked-in");
    } else {
      setOpenShift(null);
      setShiftState("not-started");
    }
  }, [attendanceLoading]);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  async function handleCheckIn() {
    if (!employee) return;
    setBusy(true);
    try {
      const record = await checkIn(employee.id.toString(), employee.branch);
      setOpenShift(record);
      setHistoryRecords((prev) => [record, ...prev].slice(0, 30));
      setHistoryPage(1);
      setShiftState("checked-in");
      addAttendanceRecord(record);
      toast.success(t("attendance.checkInSuccess"));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("errors.checkInFailed"));
    } finally {
      setBusy(false);
    }
  }

  async function handleCheckOut() {
    if (!openShift) return;
    setBusy(true);
    try {
      await checkOut(openShift.docId);
      const checkOutTime = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
      const updates = { checkOut: checkOutTime, status: "Present" };
      setHistoryRecords((prev) =>
        prev.map((r) => r.docId === openShift.docId ? { ...r, ...updates } : r)
      );
      updateAttendanceRecord(openShift.docId, updates);
      setShiftState("checked-out");
      toast.success(t("attendance.checkOutSuccess"));
      resetTimer.current = setTimeout(() => {
        setOpenShift(null);
        setShiftState("not-started");
      }, 2000);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("errors.checkOutFailed"));
    } finally {
      setBusy(false);
    }
  }

  if (!employee) return null;

  const totalPages = Math.max(1, Math.ceil(Math.min(historyRecords.length, 30) / PAGE_SIZE));
  const pagedRecords = historyRecords.slice((historyPage - 1) * PAGE_SIZE, historyPage * PAGE_SIZE);

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold">{t("attendance.title")}</h2>

      {/* Action card */}
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-8">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">{t("attendance.branch")}</p>
            <p className="font-semibold text-lg">{employee.branch}</p>
          </div>

          {shiftState === "not-started" && (
            <Button
              size="lg"
              className="gap-2 w-full max-w-xs"
              onClick={handleCheckIn}
              disabled={busy}
            >
              <LogInIcon className="h-5 w-5" />
              {busy ? t("attendance.gettingLocation") : t("attendance.checkIn")}
            </Button>
          )}

          {shiftState === "checked-in" && (
            <>
              <Badge className="text-sm px-3 py-1">{t("attendance.inProgress")}</Badge>
              <Button
                size="lg"
                variant="destructive"
                className="gap-2 w-full max-w-xs"
                onClick={handleCheckOut}
                disabled={busy}
              >
                <LogOutIcon className="h-5 w-5" />
                {busy ? t("attendance.checkingOut") : t("attendance.checkOut")}
              </Button>
            </>
          )}

          {shiftState === "checked-out" && (
            <Badge variant="secondary" className="text-sm px-3 py-1">
              {t("attendance.checkedOut")}
            </Badge>
          )}
        </CardContent>
      </Card>

      {/* Attendance history with pagination */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <ClockIcon className="h-4 w-4" />
            {t("attendance.history")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {attendanceLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : historyRecords.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("attendance.noRecords")}</p>
          ) : (
            <>
              <ul className="divide-y">
                {pagedRecords.map((r) => (
                  <li key={r.docId} className="flex items-center justify-between py-2 text-sm">
                    <div>
                      <p className="font-medium">{r.checkIn}{r.checkOut ? ` – ${r.checkOut}` : ""}</p>
                      <p className="text-xs text-muted-foreground">{r.date}</p>
                    </div>
                    <Badge
                      variant={r.status === "In progress" ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {t(statusKey(r.status))}
                    </Badge>
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between pt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setHistoryPage((p) => p - 1)}
                  disabled={historyPage === 1}
                >
                  {t("attendance.previous")}
                </Button>
                <span className="text-xs text-muted-foreground">
                  {t("attendance.pageOf", { page: historyPage, total: totalPages })}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setHistoryPage((p) => p + 1)}
                  disabled={historyPage >= totalPages}
                >
                  {t("attendance.next")}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
