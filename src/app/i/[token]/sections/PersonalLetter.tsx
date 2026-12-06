import { invitation } from '@/content/invitation';
import styles from '../letter.module.css';

export default function PersonalLetter({greeting,note,signOff='still',preview=false}:{greeting:string;note:string;signOff?:'ink'|'still';preview?:boolean}) {
  const event=invitation.events[0]; const names=`${invitation.couple.partner1} & ${invitation.couple.partner2}`;
  return <><header className={styles.cover}><div className={styles.mast}><span>{names}</span><span>{event.name}</span></div>
    <div className={styles.date} aria-hidden="true">05<i>/</i>06</div><time dateTime="2027-06-05">{invitation.dateDisplay}</time></header>
    <article className={styles.letter}><h1>{greeting}</h1><p>{note}</p><p lang="en">With love,<br/><em className={styles.signature} data-sign={signOff}>{names}</em></p></article>
    <section className={styles.details} aria-label="Waktu dan lokasi"><p>{event.time}</p><h2>{event.venue}</h2><div className={styles.actions}><a href={event.mapUrl} referrerPolicy="no-referrer">Buka peta</a>{!preview && <a className={styles.button} href="#rsvp">Konfirmasi hadir</a>}</div></section></>;
}
