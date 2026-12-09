/* Wedding details shared by the invitation and the /admin link generator */
export const INVITATION = {
  couple: {
    first: "Ashenka",
    second: "Ravindu",
    monogram: ["A", "R"],
  },
  /* each family is printed on two lines */
  parents: [
    ["(Late) Mr. Ajith De Silva", "& Mrs. Renuka De Silva"],
    ["Mr. Priyantha Jayakody", "& Mrs. Niranjanie Jayakody"],
  ],
  date: {
    weekday: "Friday",
    day: "15",
    daySuffix: "th",
    monthYear: "January 2027",
  },
  ceremony: {
    time: "4.00 PM",
    place: "St. Mary's Church, Bambalapitiya",
  },
  reception: {
    time: "7.00 PM",
    hall: "Grand Ballroom",
    venue: "Hilton Colombo",
  },
  /* Google Apps Script web app URL (ends with /exec) — see scripts/rsvp-apps-script.gs */
  rsvpScriptUrl: "https://script.google.com/macros/s/AKfycby20pFiievEmKkqqWJMKgIWUS9vTB_pihC5L1usF4YD0GBai5hd1KzG2Irj7y4vlGc/exec",
  rsvp: "Ashenka 077 123 0730 · Ravindu 077 966 0377",
} as const;
