"use client";

import { ROLE_LABELS, type UserRole } from "@/lib/types";
import { updateUserRole } from "./actions";

const roles: UserRole[] = ["employee", "manager", "second_manager", "hrbp", "admin"];

export default function RoleSelect({ userId, currentRole }: { userId: string; currentRole: UserRole }) {
  return (
    <select
      defaultValue={currentRole}
      onChange={(e) => updateUserRole(userId, e.target.value)}
      className="rounded-md border border-slate-300 px-2 py-1 text-xs"
    >
      {roles.map((r) => (
        <option key={r} value={r}>
          {ROLE_LABELS[r]}
        </option>
      ))}
    </select>
  );
}
