# Cinder Notes

A simple black notes app for Windows. When you empty the trash, lava pours in and burns the notes.

## Download

Get `Cinder-Notes-Setup.exe` from this repository's **Releases** page and run it.

The installer isn't code-signed, so Windows may show a "Windows protected your PC" message.

## Features

- Notes list on the left, with a new note button and a trash can above it
- Bold, underline, four highlight colors, text size, and left, center or right alignment
- Restore notes from the trash, or burn them for good
- Saves automatically and works offline

## Where notes are saved

- **Windows app:** in `%APPDATA%\Cinder Notes\notes.json` on your computer.
- **In a browser:** you can also open `index.html` in Chrome or Edge. Those notes stay in that browser, and clearing its data erases them.

Notes are never sent anywhere, and the two versions don't share notes.

## Build it yourself

You need [Node.js](https://nodejs.org).

    npm install
    npm run build

The installer appears in the `dist` folder.
