import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { updateEmployee } from "../lib/auth";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { PencilIcon, CheckIcon, XIcon } from "lucide-react";

type EditableField = "contact" | "email" | "password";

export default function ProfilePage() {
  const { employee, refreshEmployee } = useAuth();
  const { t } = useTranslation();
  const [editing, setEditing] = useState<EditableField | null>(null);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);

  if (!employee) return null;

  function startEdit(field: EditableField, current: string) {
    setEditing(field);
    setDraft(field === "password" ? "" : current);
  }

  function cancelEdit() {
    setEditing(null);
    setDraft("");
  }

  async function saveEdit() {
    if (!editing || !employee) return;
    if (!draft.trim()) {
      toast.error(t("profile.emptyError"));
      return;
    }
    setSaving(true);
    try {
      await updateEmployee(employee.docId, editing, draft.trim());
      refreshEmployee({ [editing]: draft.trim() });
      toast.success(t("profile.saved"));
      setEditing(null);
      setDraft("");
    } catch {
      toast.error(t("profile.saveFailed"));
    } finally {
      setSaving(false);
    }
  }

  const readOnlyFields = [
    { labelKey: "profile.fullName", value: employee.name },
    { labelKey: "profile.employeeId", value: employee.id.toString() },
    { labelKey: "profile.branch", value: employee.branch },
    { labelKey: "profile.role", value: employee.job_title },
  ];

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-bold">{t("profile.title")}</h2>

      {/* Read-only info */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{t("profile.employeeInfo")}</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="divide-y">
            {readOnlyFields.map(({ labelKey, value }) => (
              <div key={labelKey} className="flex justify-between py-2.5 text-sm">
                <dt className="text-muted-foreground">{t(labelKey)}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      {/* Editable fields */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{t("profile.contactSecurity")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 divide-y">
          <EditableRow
            labelKey="profile.contact"
            value={employee.contact.toString()}
            field="contact"
            editing={editing}
            draft={draft}
            saving={saving}
            onEdit={startEdit}
            onChange={setDraft}
            onSave={saveEdit}
            onCancel={cancelEdit}
            inputType="tel"
          />
          <EditableRow
            labelKey="profile.email"
            value={employee.email}
            field="email"
            editing={editing}
            draft={draft}
            saving={saving}
            onEdit={startEdit}
            onChange={setDraft}
            onSave={saveEdit}
            onCancel={cancelEdit}
            inputType="email"
          />
          <EditableRow
            labelKey="profile.password"
            value="••••••••"
            field="password"
            editing={editing}
            draft={draft}
            saving={saving}
            onEdit={startEdit}
            onChange={setDraft}
            onSave={saveEdit}
            onCancel={cancelEdit}
            inputType="password"
          />
        </CardContent>
      </Card>
    </div>
  );
}

type EditableRowProps = {
  labelKey: string;
  value: string;
  field: EditableField;
  editing: EditableField | null;
  draft: string;
  saving: boolean;
  onEdit: (field: EditableField, current: string) => void;
  onChange: (val: string) => void;
  onSave: () => void;
  onCancel: () => void;
  inputType?: string;
};

function EditableRow({
  labelKey, value, field, editing, draft, saving,
  onEdit, onChange, onSave, onCancel, inputType = "text",
}: EditableRowProps) {
  const { t } = useTranslation();
  const isEditing = editing === field;
  const label = t(labelKey);

  return (
    <div className="py-3">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-sm text-muted-foreground">{label}</span>
        {!isEditing && (
          <button
            onClick={() => onEdit(field, value === "••••••••" ? "" : value)}
            className="text-muted-foreground hover:text-primary transition-colors"
            aria-label={t("profile.editAriaLabel", { field: label })}
          >
            <PencilIcon className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
      {isEditing ? (
        <div className="flex gap-2">
          <Input
            type={inputType}
            value={draft}
            onChange={(e) => onChange(e.target.value)}
            placeholder={label}
            className="flex-1 h-8 text-sm"
            autoFocus
          />
          <Button size="sm" className="h-8 px-2" onClick={onSave} disabled={saving}>
            <CheckIcon className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="ghost" className="h-8 px-2" onClick={onCancel} disabled={saving}>
            <XIcon className="h-3.5 w-3.5" />
          </Button>
        </div>
      ) : (
        <p className="text-sm font-medium">{value}</p>
      )}
    </div>
  );
}
