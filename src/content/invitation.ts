export type PersonProfile = {
  shortName: string;
  fullName: string;
  relation: string;
  parents: string;
  socialHandle?: string;
  socialUrl?: string;
  photo?: string;
};

export type InvitationEvent = {
  name: string;
  dateDisplay?: string;
  time: string;
  venue: string;
  address: string;
  mapUrl?: string;
};

export type GiftAccount = {
  provider: string;
  holder: string;
  number: string;
};

export type Invitation = {
  couple: {
    partner1: string;
    partner2: string;
  };
  dateISO: string;
  dateDisplay: string;
  quote: {
    text: string;
    attribution: string;
  };
  profiles: {
    groom: PersonProfile;
    bride: PersonProfile;
  };
  events: InvitationEvent[];
  liveStream?: {
    title: string;
    note: string;
    url: string;
  };
  mapEmbedUrl: string;
  gallery: string[];
  dressCode: {
    title: string;
    text: string;
    swatches: Array<{ name: string; hex: string }>;
  };
  closing: {
    greeting: string;
    message: string;
  };
  story: Array<{
    title: string;
    date?: string;
    text: string;
  }>;
  gift?: {
    intro: string;
    accounts: GiftAccount[];
    address?: {
      recipient: string;
      lines: string;
    };
  };
  media: {
    world: {
      mobileVideo: string;
      mobileStart: string;
      mobileEnd: string;
      desktopVideo: string;
      desktopStart: string;
      desktopEnd: string;
    };
    stage: {
      coupleCutout: string;
      archMid: string;
      fgMashrabiya: string;
    };
  };
};

export const invitation: Invitation = {
  couple: {
    partner1: "Fadhel",
    partner2: "Nadiya",
  },
  dateISO: "2026-12-12T09:00:00+07:00",
  dateDisplay: "Saturday, 12 December 2026",
  quote: {
    text: "And among His signs is that He created for you mates from among yourselves, that you may dwell in tranquility with them, and He has put love and mercy between your hearts.",
    attribution: "QS. Ar-Rum: 21",
  },
  profiles: {
    groom: {
      shortName: "Fadhel",
      fullName: "Mohammad Fadhel Hasbullah",
      relation: "Second son of",
      parents: "Bpk. H. Hasbullah & Ibu Hj. Rahmawati",
      socialHandle: "@fadhel",
      socialUrl: "https://instagram.com/fadhel",
    },
    bride: {
      shortName: "Nadiya",
      fullName: "Nadiya Ivana Dewi",
      relation: "First daughter of",
      parents: "Bpk. H. Ahmad Fauzi & Ibu Hj. Siti Aminah",
      socialHandle: "@nadiyaivana",
      socialUrl: "https://instagram.com/nadiyaivana",
    },
  },
  events: [
    {
      name: "Akad Nikah",
      dateDisplay: "Saturday, 12 December 2026",
      time: "09:00 – 10:30 WIB",
      venue: "Ruang Utama Masjid Al-Ikhlas",
      address: "Jl. Kemang Raya No. 12, Jakarta Selatan, DKI Jakarta 12730",
      mapUrl: "https://maps.google.com/?q=Masjid+Al-Ikhlas+Kemang+Jakarta+Selatan",
    },
    {
      name: "Walimatul Ursy",
      dateDisplay: "Saturday, 12 December 2026",
      time: "11:00 – 14:00 WIB",
      venue: "Aula Mihrab, Lantai 1 Masjid Al-Ikhlas",
      address: "Jl. Kemang Raya No. 12, Jakarta Selatan, DKI Jakarta 12730",
      mapUrl: "https://maps.google.com/?q=Masjid+Al-Ikhlas+Kemang+Jakarta+Selatan",
    },
  ],
  mapEmbedUrl: "https://www.google.com/maps/embed?pb=REPLACE_ME",
  gallery: ["/gallery/1.webp", "/gallery/2.webp", "/gallery/3.webp"],
  dressCode: {
    title: "Dress Code",
    text: "Modest formal attire or batik in warm ivory, stone, brass, or muted olive tones.",
    swatches: [
      { name: "Warm Ivory", hex: "#F7F2E8" },
      { name: "Travertine Sand", hex: "#D8C7AE" },
      { name: "Antique Brass", hex: "#B89352" },
      { name: "Muted Olive", hex: "#595D55" },
    ],
  },
  closing: {
    greeting: "Wassalamu'alaikum Warahmatullahi Wabarakatuh",
    message:
      "Your presence and prayers are the greatest blessing as we begin our life together. Thank you for sharing in our joy.",
  },
  story: [
    {
      title: "First Meeting",
      date: "March 2023",
      text: "A quiet afternoon seminar in Jakarta turned into an unhurried conversation over tea that neither of us wanted to end.",
    },
    {
      title: "Growing Closer",
      date: "November 2023",
      text: "Shared weekend visits to bookshops and family gatherings showed us how effortless peace feels with the right companion.",
    },
    {
      title: "The Proposal",
      date: "May 2026",
      text: "With the blessings of both families gathered at home, we promised to walk forward with sincerity, patience, and gratitude.",
    },
    {
      title: "Toward the Mihrab",
      date: "December 2026",
      text: "We look forward to welcoming our dearest family and friends inside Masjid Al-Ikhlas as we recite our vows.",
    },
  ],
  gift: {
    intro:
      "Your prayers and presence mean everything to us. Should you wish to share a token of love, you may use the details below.",
    accounts: [
      {
        provider: "Bank Syariah Indonesia (BSI)",
        holder: "Mohammad Fadhel Hasbullah",
        number: "7123456789",
      },
      {
        provider: "Bank Central Asia (BCA)",
        holder: "Nadiya Ivana Dewi",
        number: "5480123456",
      },
    ],
    address: {
      recipient: "Fadhel & Nadiya",
      lines: "Jl. Kemang Timur No. 24, Jakarta Selatan 12730",
    },
  },
  media: {
    world: {
      mobileVideo: "/world/mihrab-mobile.mp4",
      mobileStart: "/world/mihrab-mobile-start.webp",
      mobileEnd: "/world/mihrab-mobile-end.webp",
      desktopVideo: "/world/mihrab-desktop.mp4",
      desktopStart: "/world/mihrab-desktop-start.webp",
      desktopEnd: "/world/mihrab-desktop-end.webp",
    },
    stage: {
      coupleCutout: "/stage/couple-cutout.webp",
      archMid: "/stage/arch-mid.webp",
      fgMashrabiya: "/stage/fg-mashrabiya.webp",
    },
  },
};
