interface WishMessage {
  id: string;
  name: string;
  text: string;
  createdAt: string;
}

interface WishesWallProps {
  messages: WishMessage[];
  styles: Record<string, string>;
}

const DATE_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return DATE_FORMATTER.format(date);
}

export default function WishesWall({ messages, styles }: WishesWallProps) {
  if (messages.length === 0) {
    return (
      <p className={styles.wishesEmpty}>
        Be the first to share your prayers and wishes.
      </p>
    );
  }

  return (
    <ul className={styles.wishesList}>
      {messages.map((message) => {
        const formatted = formatDate(message.createdAt);
        return (
          <li key={message.id} className={styles.wishItem}>
            <div className={styles.wishHeader}>
              <p className={styles.wishAuthor}>{message.name}</p>
              {formatted && (
                <time dateTime={message.createdAt} className={styles.wishDate}>
                  {formatted}
                </time>
              )}
            </div>
            <p className={styles.wishText}>{message.text}</p>
          </li>
        );
      })}
    </ul>
  );
}
