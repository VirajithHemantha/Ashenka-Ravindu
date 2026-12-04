/* Wedding details shared by the invitation and the /admin link generator */
export const INVITATION = {
  couple: {
    bride: "ශෂිකා",
    groom: "අසංක",
    brideFull: "ශෂිකා මධුශානි",
    groomFull: "අසංක ප්‍රදීප්",
  },
  date: {
    displayNumeric: "18 . 02 . 2027",
    displayLong: "වර්ෂ 2027 ක් වූ පෙබරවාරි මස 18 වන දින",
    countdownTarget: "2027-02-18T10:00:00+05:30",
  },
  time: {
    ceremonyStart: "පෙ.ව 10.00",
    ceremonyEnd: "ප.ව 5.00",
    registration: "පෙ.ව. 10:45",
    welcome: "පෙ.ව. 9:30",
  },
  venue: {
    name: "Leisure Port Restinn",
    city: "වැල්ලවාය",
    address: "වැල්ලවාය",
    mapQuery: "Leisure Port Restinn, Wellawaya",
    googleMapsLink: "https://www.google.com/maps/search/?api=1&query=Leisure%20Port%20Restinn%2C%20Wellawaya",
  },
} as const;
