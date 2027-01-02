# Third-party components / Thành phần bên thứ ba

| Component | License | Use |
|---|---|---|
| Electron | MIT | Desktop shell |
| electron-builder, electron-updater | MIT | Installers & auto-update from GitHub Releases |
| ffmpeg-static (FFmpeg binary) | GPL-3.0 (binary), package MIT | Run as a separate process for import conversion & export; source: https://ffmpeg.org |
| googleapis | Apache-2.0 | YouTube Data API upload |
| Fontsource packages | MIT (packaging) | Delivery of the fonts below |
| Be Vietnam Pro, Montserrat, Oswald, Lora, Playfair Display, Nunito, Dancing Script, Pacifico, Bangers | SIL Open Font License 1.1 | Built-in Vietnamese fonts |
| Roboto | SIL OFL 1.1 / Apache-2.0 | Built-in font |
| Google Fonts with Vietnamese support (550+ families, loaded on demand from jsDelivr/Fontsource) | SIL OFL 1.1 / Apache-2.0 / UFL (per family) | Font library in the editor |

The editor core (app/index.html) uses only standard Web APIs (Canvas 2D, Web Audio, MediaRecorder, IndexedDB) and contains no proprietary code.
Users are responsible for having rights to the media (music, footage, fonts) they import.
