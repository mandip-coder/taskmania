"use client";

import { USER_ROLES, type UserRole } from "@/lib/constants";

interface RoleSelectProps {
  value: UserRole;
  onChange: (role: UserRole) => void;
  disabled?: boolean;
}

const roleInfo = {
  [USER_ROLES.ADMIN]: {
    label: "Admin",
    description: "Full system access",
    color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  },
  [USER_ROLES.PROJECT_MANAGER]: {
    label: "Project Manager",
    description: "Can manage projects and teams",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  },
  [USER_ROLES.TEAM_MEMBER]: {
    label: "Team Member",
    description: "Basic access to assigned tasks",
    color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  },
};

export function RoleSelect({ value, onChange, disabled }: RoleSelectProps) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as UserRole)}
      disabled={disabled}
      className="px-3 py-1.5 border border-input rounded-md bg-background text-sm"
    >
      {Object.entries(roleInfo).map(([role, info]) => (
        <option key={role} value={role}>
          {info.label}
        </option>
      ))}
    </select>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  const info = roleInfo[role];

  return (
    <span className={`px-2 py-1 rounded-full text-xs font-medium ${info.color}`}>
      {info.label}
    </span>
  );
}
