/* ============================================================
   SOFTWARES — every app on the Softwares page.
   To add another app, copy one block and change it. The first
   one is shown first. Files go in assets/softwares/.

   get.mac / get.windows — leave one out if there is no version
   for it. `url` is the installer on GitHub Releases, `has` is
   what that version includes, `first` helps on first opening.
   ============================================================ */

const RELEASES = "https://github.com/scottarreglo/scottarreglo.github.io/releases/download/";

const SOFTWARES = [
  {
    slug: "stagechaser",
    name: "StageChaser",
    logo: "assets/softwares/stagechaser-logo.webp",
    poster: "assets/softwares/stagechaser-poster.webp",
    video: "assets/softwares/stagechaser.mp4",
    kind: "For Resolume Arena",
    short: "Build chases on your own stage map and play them live in Resolume Arena.",
    long: "StageChaser reads your Advanced Output and turns every slice into a button. Light the slices you want in each step, then run the chase from inside Arena with its own plugins.",
    videoNote: "Shown on the Mac version.",
    trialDays: 5,
    version: "0.6.1",
    get: {
      mac: {
        url: RELEASES + "stagechaser-0.6.1/StageChaser-0.6.1-Mac-Trial.pkg",
        size: "5.8 MB",
        needs: "macOS 13 or later, Apple silicon or Intel",
        has: ["Step sequencer on your stage map", "Factory, Envelopes, Views and Directions", "Pixelmap looks and test signals, live into Arena", "Nine Arena plugins"],
        first: "Your Mac may say it can't check the installer. Open System Settings, then Privacy & Security, scroll down and choose Open Anyway."
      },
      windows: {
        url: RELEASES + "stagechaser-0.6.1/StageChaser-0.6.1-Windows-Trial.exe",
        size: "106 MB",
        needs: "64-bit Windows 10 or 11",
        has: ["Step sequencer on your stage map", "Eight Arena plugins", "Factory, Envelopes and Pixelmap are only on Mac for now"],
        first: "Windows may show a blue SmartScreen box. Choose More info, then Run anyway."
      }
    }
  }
];
