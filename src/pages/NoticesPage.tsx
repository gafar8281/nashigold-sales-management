import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Skeleton } from "../components/ui/skeleton";

export default function NoticesPage() {
  const { notices, noticesLoading } = useAuth();
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">{t("notices.title")}</h2>

      {noticesLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/4" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : notices.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("notices.none")}</p>
      ) : (
        <div className="space-y-3">
          {notices.map((notice) => (
            <Card key={notice.docId}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{notice.heading}</CardTitle>
                <p className="text-xs text-muted-foreground">{notice.date}</p>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-line">{notice.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
