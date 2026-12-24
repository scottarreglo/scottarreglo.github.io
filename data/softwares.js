/* ============================================================
   SOFTWARES — every app on the Softwares page.
   To add another app, copy one block and change it. The first
   one is shown first. Files go in assets/softwares/.

   get.mac / get.windows — leave one out if there is no version
   for it. `url` is the installer on GitHub Releases, `has` is
   what that version includes, `first` helps on first opening.
   `trialDays` — leave it out for an app that is simply free.
   `intel` — a second Mac installer, when Intel Macs need their own.
   `terms` — what people may and may not do with it.
   `tint` — the colour of the card: leave out for orange, or "green".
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
    works: "with Resolume Arena",
    after: "Close Arena and open the installer. When it is done, open StageChaser first, then Arena.",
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
  },
  {
    slug: "patchbay",
    name: "Patchbay",
    tint: "green",
    logo: "assets/softwares/patchbay-logo.webp",
    poster: "assets/softwares/patchbay-poster.webp",
    video: "assets/softwares/patchbay.mp4",
    kind: "For Midas M32 and Behringer X32",
    short: "See your whole M32 or X32 patch in one grid, and change it with a click.",
    long: "Patchbay finds your console on the network and shows every input and output as one grid of sources and destinations. Patch one channel or eight at a time, rename channels, and save the whole patch for the next show. No console nearby? Open the demo and try it.",
    videoNote: "Shown with the built-in demo console. Try it on spare outputs first: changes reach the console right away.",
    works: "and an M32 or X32 on the same network",
    terms: "Free to use, at paid shows too. © 2026 Scott Arreglo, all rights reserved: please don't copy, change or resell it. To share it, send this page.",
    version: "0.4.4",
    get: {
      mac: {
        url: RELEASES + "patchbay-0.4.4/Patchbay-0.4.4-Mac-Apple-Silicon.dmg",
        size: "122 MB",
        needs: "macOS 13 or later, Apple silicon",
        intel: {
          url: RELEASES + "patchbay-0.4.4/Patchbay-0.4.4-Mac-Intel.dmg",
          size: "129 MB",
          needs: "macOS 13 or later, Intel"
        },
        has: ["Inputs, outputs and user routing in one grid", "Your console's channel names, editable", "One key to switch from Waves to direct inputs", "Save, preview and share patches"],
        after: "Open it and drag Patchbay into Applications.",
        first: "Your Mac may say it can't check the app. Open System Settings, then Privacy & Security, scroll down and choose Open Anyway. If it asks to find devices on your local network, choose Allow so it can reach the console."
      },
      windows: {
        url: RELEASES + "patchbay-0.4.4/Patchbay-0.4.4-Windows-Setup.exe",
        size: "122 MB",
        needs: "64-bit Windows 10 or 11",
        has: ["Inputs, outputs and user routing in one grid", "Your console's channel names, editable", "One key to switch from Waves to direct inputs", "Save, preview and share patches"],
        after: "Open the installer and follow the steps.",
        first: "Windows may show a blue SmartScreen box. Choose More info, then Run anyway. If the firewall asks, allow Patchbay on private networks so it can reach the console."
      }
    }
  }
];
