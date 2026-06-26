export default function UserAvatar({ user, size = 'h-8 w-8' }) {
  const initials = (user?.displayName || user?.email || '?')
    .split(' ')
    .map((item) => item[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  if (user?.avatar) {
    return <img src={user.avatar} alt={user.displayName || 'User avatar'} className={`${size} rounded-full object-cover`} />;
  }

  return (
    <span className={`${size} inline-flex items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700 dark:bg-blue-500/20 dark:text-blue-200`}>
      {initials}
    </span>
  );
}
