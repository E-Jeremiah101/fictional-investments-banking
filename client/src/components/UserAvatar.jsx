export default function UserAvatar({ user, className = "" }) {
  const initials =
    [user?.firstName, user?.lastName]
      .filter(Boolean)
      .map((name) => name[0])
      .join("")
      .toUpperCase() || "CU";

  return (
    <div
      role="img"
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#0b3b8c] font-bold text-white ${className}`}
      aria-label={`${[user?.firstName, user?.lastName].filter(Boolean).join(" ") || "Customer"} profile photo`}
    >
      <span>{initials}</span>
      {user?.profilePhotoUrl && (
        <img
          src={user.profilePhotoUrl}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      )}
    </div>
  );
}
