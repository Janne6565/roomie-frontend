/**
 * Roomie's Datenschutzerklärung, in both languages.
 *
 * Legal text lives here rather than in the i18n resources: it is versioned as one document, and
 * every sentence has to stay true of the app as built. If a section stops matching the code, one
 * of the two is the bug; move `effective` whenever the text changes.
 *
 * What it rests on (checked against the code on 2026-12-07):
 * - Local mode keeps apartments and plan images in IndexedDB; nothing is sent.
 * - Imported plan images never sync, even with an account (db.underlays is local only).
 * - IKEA search and GLB models go through our backend; product images are <img> tags pointing at
 *   www.ikea.com, so the browser contacts IKEA directly.
 * - Poly Pizza search goes through our backend (the API key stays there); thumbnails and GLB
 *   models load in the browser straight from static.poly.pizza, also later in Walk and Furnish
 *   for every placed Poly Pizza item.
 * - Fonts are bundled (@fontsource), no third-party CDN.
 * - Backend logs, metrics and sampled traces leave the cluster for Grafana Cloud via Alloy.
 * - Browser diagnostics (Grafana Faro, src/diagnostics/faro.ts) start only after the consent slip is
 *   answered ANONYMOUS or FULL; they go through our nginx at /faro/collect, which strips IP headers,
 *   cookies and Referer. Invite tokens and URL query strings are removed at both levels; at
 *   ANONYMOUS also the account and apartment ids. The answer sits in localStorage.
 * - No mail is sent, no analytics or ads.
 */

import { SUPERVISORY_AUTHORITY as AUTHORITY, OPERATOR } from "./operator";
import type { LegalDocument } from "./types";

export const PRIVACY_POLICY: LegalDocument = {
  id: "privacy",
  effective: "2026-12-07",
  title: { de: "Datenschutzerklärung", en: "Privacy policy" },
  lede: { de: "Informationen nach Art. 13 DSGVO", en: "Information under Art. 13 GDPR" },
  numbered: true,
  summary: {
    de: "Kurz gefasst: Ohne Konto bleibt alles auf deinem Gerät. Mit Konto speichern wir deine E-Mail-Adresse, deinen Namen und deine Wohnungen, um sie zwischen deinen Geräten abzugleichen. Fehlerdiagnose im Browser nur, wenn du ausdrücklich zustimmst. Keine Werbung, kein Tracking, kein Verkauf von Daten.",
    en: "In short: without an account everything stays on your device. With an account we store your e-mail address, your name and your apartments so they sync between your devices. Error diagnostics in the browser only if you explicitly agree. No advertising, no tracking, no sale of data.",
  },
  sections: [
    {
      id: "controller",
      heading: { de: "Verantwortlicher", en: "Controller" },
      paragraphs: [
        {
          de: `${OPERATOR.name}, ${OPERATOR.street}, ${OPERATOR.city}, ${OPERATOR.email}. Roomie ist ein privat betriebenes, nicht kommerzielles Projekt. Ein Datenschutzbeauftragter ist nicht bestellt, da die Voraussetzungen des § 38 BDSG nicht vorliegen.`,
          en: `${OPERATOR.name}, ${OPERATOR.street}, ${OPERATOR.city}, Germany, ${OPERATOR.email}. Roomie is a privately run, non-commercial project. No data protection officer has been appointed, as the conditions of § 38 BDSG are not met.`,
        },
      ],
    },
    {
      id: "local",
      heading: { de: "Nutzung ohne Konto", en: "Using Roomie without an account" },
      paragraphs: [
        {
          de: "Deine Wohnungen, Grundrisse, Möbel und importierten Grundriss-Bilder werden im Speicher deines Browsers (IndexedDB) abgelegt und nicht an uns übertragen. Es gibt davon keine Kopie bei uns. Wenn du die Website-Daten im Browser löschst, sind sie weg.",
          en: "Your apartments, floor plans, furniture and imported floor plan images are kept in your browser's storage (IndexedDB) and are not sent to us. We hold no copy of them. If you clear the site data in your browser, they are gone.",
        },
        {
          de: "Importierte Grundriss-Bilder bleiben auch mit Konto ausschließlich auf deinem Gerät.",
          en: "Imported floor plan images stay on your device alone, even when you have an account.",
        },
      ],
    },
    {
      id: "account",
      heading: { de: "Konto und Synchronisierung", en: "Account and sync" },
      paragraphs: [
        {
          de: "Kontodaten: E-Mail-Adresse, Anzeigename, bei Registrierung mit Passwort ein Passwort-Hash (nie das Passwort selbst), Zeitpunkt der Registrierung und der letzten Nutzung. Bei Anmeldung über Google oder GitHub zusätzlich der Name des Anbieters und die von dort übermittelte Nutzerkennung.",
          en: "Account data: e-mail address, display name, a password hash if you register with a password (never the password itself), when you registered and when you last used Roomie. If you sign in with Google or GitHub, additionally the provider's name and the user identifier it passes on.",
        },
        {
          de: "Wohnungsdaten: Name, Symbol, Raumhöhe und der Grundriss mit Wänden, Türen, Fenstern, Böden und Möbeln jeder Wohnung, die du synchronisierst. Löschst du eine Wohnung, wird ihr Inhalt sofort entfernt; eine Markierung bleibt, damit deine anderen Geräte ihre Kopie ebenfalls entfernen.",
          en: "Apartment data: the name, icon, room height and floor plan (walls, doors, windows, floors and furniture) of every apartment you sync. If you delete an apartment, its contents are removed at once; a marker remains so your other devices remove their copy as well.",
        },
        {
          de: "Teilen: Teilst du eine Wohnung per Einladungslink, sehen alle, die beigetreten sind, deinen Anzeigenamen, deine E-Mail-Adresse und den Grundriss; umgekehrt siehst du ihre. Wir speichern, wer mit welcher Rolle Zugriff hat, wer den Link erstellt hat, wie lange er gilt und wer eine Wohnung zuletzt geändert hat. Wer einen gültigen Link öffnet, sieht schon vor der Anmeldung deinen Namen sowie Name, Fläche und Zimmerzahl der Wohnung. Eingefügte Grundriss-Bilder bleiben auf dem Gerät und werden nicht geteilt.",
          en: "Sharing: if you share an apartment with an invite link, everyone who joins sees your display name, your e-mail address and the floor plan, and you see theirs. We store who has access with which role, who created the link, how long it is valid and who last changed an apartment. Anyone who opens a valid link sees your name and the apartment's name, area and room count before signing in. Imported floor plan images stay on the device and are not shared.",
        },
      ],
    },
    {
      id: "technical",
      heading: { de: "Server-Logs und Betriebsdaten", en: "Server logs and operational data" },
      paragraphs: [
        {
          de: "Beim Aufruf der Website verarbeitet unser Server technisch notwendige Daten: IP-Adresse, Zeitpunkt, angefragte Adresse und Browserkennung. Außerdem erfassen wir technische Messwerte und stichprobenartige Traces zu Fehlern und Antwortzeiten des Servers. Daraus bilden wir keine Nutzerprofile.",
          en: "When you open the website our server processes technically necessary data: IP address, time, requested address and browser identifier. We also record technical metrics and sampled traces about the server's errors and response times. We build no user profiles from them.",
        },
      ],
    },
    {
      id: "diagnostics",
      heading: { de: "Fehlerdiagnose im Browser", en: "Error diagnostics in the browser" },
      paragraphs: [
        {
          de: "Beim ersten Besuch fragt Roomie, ob und wie viel es uns melden darf, wenn im Browser etwas schiefgeht. Bevor du antwortest, und wenn du „Nichts“ wählst, wird nichts erfasst und das dafür nötige Programm (Grafana Faro) gar nicht erst geladen.",
          en: "On your first visit Roomie asks whether, and how much, it may tell us when something goes wrong in the browser. Before you answer, and if you choose “Nothing”, nothing is collected and the software for it (Grafana Faro) is not even loaded.",
        },
        {
          de: "„Nur anonym“: JavaScript-Fehler mit der Seite, auf der sie auftraten, Lade- und Reaktionszeiten sowie Browser- und Gerätetyp. Ohne Sitzungskennung, ohne Kontobezug und ohne Wohnungs-IDs; zwei Meldungen von dir lassen sich nicht miteinander verbinden.",
          en: "“Anonymous only”: JavaScript errors with the page they happened on, load and responsiveness timings, and browser and device type. No session identifier, no account link and no apartment IDs; two reports from you cannot be connected to each other.",
        },
        {
          de: "„Vollständig“ ergänzt: eine zufällige Sitzungskennung, die nur für den geöffneten Tab gilt und mit ihm verschwindet, die Kennung deines Kontos, die besuchten Seiten samt Wohnungs-IDs, welche der wichtigsten Schaltflächen du drückst und wie lange sie dauern, sowie die Verknüpfung mit dem zugehörigen Trace auf unserem Server.",
          en: "“Full” adds: a random session identifier that only applies to the open tab and disappears with it, your account's identifier, the pages you visit including apartment IDs, which of the main buttons you press and how long they take, and the link to the matching trace on our server.",
        },
        {
          de: "Auf beiden Stufen nie dabei: Namen und Inhalte deiner Wohnungen, Grundriss-Bilder, Suchbegriffe und Einladungslinks. Die Daten gehen zuerst an unseren eigenen Server, der IP-Adresse, Cookies und die aufgerufene Adresse entfernt, bevor er sie an Grafana Cloud weiterleitet. Deine Antwort merkt sich der lokale Speicher deines Browsers; ändern oder widerrufen kannst du sie jederzeit im Kontomenü unter „Diagnose“, mit Wirkung für die Zukunft.",
          en: "Never included at either level: the names and contents of your apartments, floor plan images, search terms and invite links. The data first goes to our own server, which removes your IP address, cookies and the page address before forwarding it to Grafana Cloud. Your browser's local storage remembers your answer; you can change or withdraw it at any time in the account menu under “Diagnostics”, with effect for the future.",
        },
      ],
    },
    {
      id: "storage",
      heading: { de: "Cookies und Speicher im Browser", en: "Cookies and browser storage" },
      paragraphs: [
        {
          de: "Wenn du angemeldet bist, setzen wir ein httpOnly-Cookie, das deine Anmeldung erneuert. Während der Anmeldung über Google oder GitHub kommt ein kurzlebiges Cookie hinzu, das vor gefälschten Anmeldungen schützt. Im lokalen Speicher merken wir uns Sprache, Farbschema, ob du Roomie schon einmal geöffnet hast und deine Antwort zur Fehlerdiagnose; meldest du dich von einer Einladung aus an, merkt sich der Sitzungsspeicher den Link, bis du zurück bist.",
          en: "When you are signed in we set an httpOnly cookie that renews your sign-in. While you sign in with Google or GitHub a short-lived cookie is added that protects against forged sign-ins. In local storage we remember your language, colour scheme, whether you have opened Roomie before and your answer about error diagnostics; if you sign in from an invite, session storage keeps the link until you are back.",
        },
        {
          de: "All das ist für den Betrieb unbedingt erforderlich und nach § 25 Abs. 2 Nr. 2 TDDDG einwilligungsfrei. Analyse-, Werbe- oder Tracking-Cookies setzen wir nicht ein. Die Fehlerdiagnose im Browser greift nur mit deiner Einwilligung nach § 25 Abs. 1 TDDDG auf dein Gerät zu.",
          en: "All of this is strictly necessary for the app to work and needs no consent under § 25 (2) no. 2 TDDDG. We use no analytics, advertising or tracking cookies. Error diagnostics in the browser access your device only with your consent under § 25 (1) TDDDG.",
        },
      ],
    },
    {
      id: "recipients",
      heading: { de: "Empfänger und Auftragsverarbeiter", en: "Recipients and processors" },
      paragraphs: [
        {
          de: "Hosting: Roomie läuft auf Servern der Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen, Deutschland, als Auftragsverarbeiter nach Art. 28 DSGVO. Schriften und alle Dateien der Website kommen von diesem Server, nicht von Drittanbietern.",
          en: "Hosting: Roomie runs on servers of Hetzner Online GmbH, Industriestr. 25, 91710 Gunzenhausen, Germany, as a processor under Art. 28 GDPR. Fonts and every file of the website come from this server, not from third parties.",
        },
        {
          de: "Monitoring: Server-Logs, Messwerte und Traces sowie, wenn du zugestimmt hast, die Fehlerdiagnose aus dem Browser verarbeitet Raintank, Inc. (Grafana Labs), USA, als Auftragsverarbeiter nach Art. 28 DSGVO. Gespeichert wird in einem Rechenzentrum in Frankfurt am Main. Weil das Unternehmen in den USA sitzt, ist ein Zugriff von dort nicht ausgeschlossen; Grafana Labs ist nach dem EU-US Data Privacy Framework zertifiziert (Art. 45 DSGVO), ergänzend gelten die Standardvertragsklauseln.",
          en: "Monitoring: server logs, metrics and traces, and browser error diagnostics if you have agreed to them, are processed by Raintank, Inc. (Grafana Labs), USA, as a processor under Art. 28 GDPR. Storage is in a data centre in Frankfurt am Main. Because the company is based in the USA, access from there cannot be ruled out; Grafana Labs is certified under the EU-US Data Privacy Framework (Art. 45 GDPR), with the standard contractual clauses in addition.",
        },
        {
          de: "IKEA-Katalog: Suchanfragen und 3D-Modelle laufen über unseren Server, IKEA sieht dabei nur unseren Server. Die Produktbilder in den Suchergebnissen lädt dein Browser jedoch direkt von www.ikea.com; dabei erhält IKEA deine IP-Adresse und Browserkennung. Das geschieht nur, wenn du im Einrichten-Modus die IKEA-Suche benutzt.",
          en: "IKEA catalogue: searches and 3D models go through our server, so IKEA only sees our server. The product pictures in the search results, however, are loaded by your browser straight from www.ikea.com, which gives IKEA your IP address and browser identifier. This only happens when you use the IKEA search in Furnish mode.",
        },
        {
          de: "Poly Pizza (poly.pizza): Suchanfragen im Poly-Pizza-Katalog laufen über unseren Server, Poly Pizza sieht dabei nur unseren Server. Vorschaubilder und 3D-Modelle lädt dein Browser dagegen direkt von static.poly.pizza; dabei erhält Poly Pizza deine IP-Adresse und Browserkennung. Das geschieht, wenn du den Poly-Pizza-Katalog im Einrichten-Modus benutzt, und immer dann, wenn ein Plan mit einem Poly-Pizza-Modell angezeigt wird.",
          en: "Poly Pizza (poly.pizza): searches in the Poly Pizza catalogue go through our server, so Poly Pizza only sees our server. Thumbnails and 3D models, however, are loaded by your browser straight from static.poly.pizza, which gives Poly Pizza your IP address and browser identifier. This happens when you use the Poly Pizza catalogue in Furnish mode, and whenever a plan containing a Poly Pizza model is shown.",
        },
        {
          de: "Anmeldung über Google (Google Ireland Limited, Irland) oder GitHub (GitHub, Inc., USA): Nur wenn du diese Schaltfläche wählst, leitet dich Roomie zum Anbieter weiter. Er erfährt, dass du dich bei Roomie anmeldest, und übermittelt uns deine Nutzerkennung, E-Mail-Adresse und deinen Namen. Für die Verarbeitung beim Anbieter gelten dessen Datenschutzbestimmungen.",
          en: "Signing in with Google (Google Ireland Limited, Ireland) or GitHub (GitHub, Inc., USA): only if you choose that button does Roomie send you to the provider. It learns that you are signing in to Roomie and passes us your user identifier, e-mail address and name. The provider's own privacy terms apply to what it processes.",
        },
        {
          de: "Darüber hinaus geben wir keine Daten weiter. Keine Werbedienste, keine Werbeprofile, kein Verkauf von Daten.",
          en: "Beyond that we pass on no data. No advertising services, no advertising profiles, no sale of data.",
        },
      ],
    },
    {
      id: "bases",
      heading: { de: "Rechtsgrundlagen", en: "Legal bases" },
      paragraphs: [
        {
          de: "Konto und Synchronisierung, einschließlich der Anmeldung über Google oder GitHub: Art. 6 Abs. 1 lit. b DSGVO (Vertrag). Fehlerdiagnose im Browser: Art. 6 Abs. 1 lit. a DSGVO und § 25 Abs. 1 TDDDG (Einwilligung), jederzeit widerrufbar. Server-Logs, Messwerte, Traces und Missbrauchsabwehr: Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes Interesse ist ein sicherer und funktionierender Betrieb. Produktbilder von IKEA sowie Vorschaubilder und Modelle von Poly Pizza: Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes Interesse ist, dir die Produkte und Modelle zu zeigen, die du suchst und platzierst.",
          en: "Account and sync, including signing in with Google or GitHub: Art. 6 (1) (b) GDPR (contract). Error diagnostics in the browser: Art. 6 (1) (a) GDPR and § 25 (1) TDDDG (consent), which you can withdraw at any time. Server logs, metrics, traces and abuse prevention: Art. 6 (1) (f) GDPR; our legitimate interest is running the service securely and reliably. IKEA product pictures and Poly Pizza thumbnails and models: Art. 6 (1) (f) GDPR; our legitimate interest is showing you the products and models you search for and place.",
        },
      ],
    },
    {
      id: "retention",
      heading: { de: "Speicherdauer", en: "Retention" },
      paragraphs: [
        {
          de: "Kontodaten und synchronisierte Wohnungen, bis du das Konto löschst (im Kontomenü unter „Konto löschen“); sie werden dann sofort aus der Datenbank entfernt. Server-Logs, Traces und Fehlerdiagnose aus dem Browser 14 Tage. Daten in deinem Browser, bis du sie dort löschst.",
          en: "Account data and synced apartments until you delete the account (in the account menu under “Delete account”); they are then removed from the database at once. Server logs, traces and browser error diagnostics for 14 days. Data in your browser until you delete it there.",
        },
      ],
    },
    {
      id: "rights",
      heading: { de: "Deine Rechte", en: "Your rights" },
      paragraphs: [
        {
          de: `Du hast das Recht auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch (Art. 21), insbesondere gegen Verarbeitungen auf Grundlage berechtigter Interessen. Schreib dafür an ${OPERATOR.email}.`,
          en: `You have the right of access (Art. 15), rectification (Art. 16), erasure (Art. 17), restriction of processing (Art. 18), data portability (Art. 20) and objection (Art. 21), in particular to processing based on legitimate interests. Write to ${OPERATOR.email} to use them.`,
        },
        {
          de: `Beschwerderecht bei einer Aufsichtsbehörde (Art. 77 DSGVO), zuständig ist: ${AUTHORITY}.`,
          en: `You may complain to a supervisory authority (Art. 77 GDPR); the one responsible is: ${AUTHORITY}.`,
        },
      ],
    },
  ],
};
