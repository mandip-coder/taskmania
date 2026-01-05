interface UserAvatarProps {
  name?: string;
  avatar?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function UserAvatar({ name, avatar, size = "md", className = "" }: UserAvatarProps) {
  const sizeClasses = {
    sm: "h-6 w-6 text-xs",
    md: "h-8 w-8 text-sm",
    lg: "h-12 w-12 text-base",
  };

  const initial = name?.charAt(0).toUpperCase() || "U";

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name || "User"}
        className={`${sizeClasses[size]} rounded-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClasses[size]} rounded-full bg-primary flex items-center justify-center text-primary-foreground font-medium ${className}`}
    >
      {initial}
    </div>
  );
}
