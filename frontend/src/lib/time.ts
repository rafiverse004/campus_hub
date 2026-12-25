/** Formats a Unix timestamp (seconds) as "Today, 3:05 PM" or "Dec 24, 3:05 PM". */
export function formatTime(seconds: number): string {
  const date = new Date(seconds * 1000);
  const time = date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  if (date.toDateString() === new Date().toDateString()) return `Today, ${time}`;

  const day = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${day}, ${time}`;
}
