import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { Card, CardContent } from "../components/ui/card";
import { TrendingUpIcon } from "lucide-react";

export default function TargetsPage() {
  const { employee } = useAuth();
  const { t } = useTranslation();
  if (!employee) return null;

  const target = employee.monthly_target ?? 0;
  const achieved = employee.target_achieved ?? 0;
  const remaining = Math.max(0, target - achieved);
  const progress = target > 0 ? Math.min(100, (achieved / target) * 100) : 0;
  const unit = employee.target_unit ?? "SAR";

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold">{t("targets.title")}</h2>

      {/* Progress bar */}
      <Card>
        <CardContent className="pt-6 space-y-3">
          <div className="flex items-center gap-2">
            <TrendingUpIcon className="h-5 w-5 text-primary" />
            <span className="font-semibold">{t("targets.monthlyProgress")}</span>
            <span className="ms-auto text-sm text-muted-foreground">{progress.toFixed(0)}%</span>
          </div>
          <div className="h-3 rounded-full bg-secondary overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Stat tiles */}
      <div className="grid grid-cols-1 gap-3">
        <StatCard label={t("targets.monthlyTarget")} value={target} unit={unit} color="text-foreground" />
        <StatCard label={t("targets.achieved")} value={achieved} unit={unit} color="text-green-600" />
        <StatCard label={t("targets.remaining")} value={remaining} unit={unit} color="text-orange-500" />
      </div>
    </div>
  );
}

function StatCard({ label, value, unit, color }: { label: string; value: number; unit: string; color: string }) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between py-4">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className={`text-lg font-bold ${color}`}>
          {value.toLocaleString()} <span className="text-sm font-normal">{unit}</span>
        </span>
      </CardContent>
    </Card>
  );
}
