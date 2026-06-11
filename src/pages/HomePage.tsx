import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { statusKey } from "../lib/status";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Skeleton } from "../components/ui/skeleton";
import { BellIcon, TrendingUpIcon } from "lucide-react";

function statusVariant(status: string): "default" | "secondary" | "destructive" | "outline" {
  if (status === "In progress") return "default";
  if (status === "Present") return "secondary";
  return "outline";
}

export default function HomePage() {
  const { employee, notices, noticesLoading, todayAttendance, attendanceLoading } = useAuth();
  const navigate = useNavigate();
  const { t } = useTranslation();

  if (!employee) return null;

  const loading = noticesLoading || attendanceLoading;
  const latestNotice = notices[0] ?? null;
  const todayRecord =
    todayAttendance.find((r) => r.status === "In progress") ??
    todayAttendance[todayAttendance.length - 1] ??
    null;

  const target = employee.monthly_target ?? 0;
  const achieved = employee.target_achieved ?? 0;
  const remaining = Math.max(0, target - achieved);
  const progress = target > 0 ? Math.min(100, (achieved / target) * 100) : 0;
  const unit = employee.target_unit ?? "SAR";

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold">
          {t("home.hello", { name: employee.name.split(" ")[0] })}
        </h2>
        <p className="text-sm text-muted-foreground">{employee.job_title} · {employee.branch}</p>
      </div>

      {/* Attendance status */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">{t("home.today")}</span>
        {loading ? (
          <Skeleton className="h-5 w-24" />
        ) : (
          <Badge variant={todayRecord ? statusVariant(todayRecord.status) : "outline"}>
            {todayRecord ? t(statusKey(todayRecord.status)) : t("home.notCheckedIn")}
          </Badge>
        )}
      </div>

      {/* Sales target card */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <TrendingUpIcon className="h-4 w-4" />
            {t("home.monthlyTarget")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t("home.progress")}</span>
            <span className="font-medium">{progress.toFixed(0)}%</span>
          </div>
          <div className="h-2 rounded-full bg-secondary overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="grid grid-cols-3 gap-2 pt-1 text-center text-sm">
            <div>
              <p className="text-muted-foreground text-xs">{t("home.target")}</p>
              <p className="font-semibold">{target.toLocaleString()} {unit}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">{t("home.achieved")}</p>
              <p className="font-semibold text-green-600">{achieved.toLocaleString()} {unit}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">{t("home.remaining")}</p>
              <p className="font-semibold text-orange-500">{remaining.toLocaleString()} {unit}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Latest notice card */}
      <Card
        className="cursor-pointer hover:bg-accent/50 transition-colors"
        onClick={() => navigate("/notices")}
      >
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <BellIcon className="h-4 w-4" />
            {t("home.latestNotice")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/4" />
            </div>
          ) : latestNotice ? (
            <>
              <p className="text-sm font-medium">{latestNotice.heading}</p>
              <p className="text-xs text-muted-foreground mt-1">{latestNotice.date}</p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">{t("home.noNotices")}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
