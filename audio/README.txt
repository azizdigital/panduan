FOLDER AUDIO — Panduan Ibadah
==============================
Letak fail .mp3 anda di dalam folder ini.

Kemudian buka index.html, cari bahagian "const WIRID_AUDIO={ ... }"
dan isi nama fail bagi setiap kad. Contoh:

  w01:"istighfar.mp3",
  w02:"tauhid.mp3",
  ...

- Kad dengan nama kosong ("") tidak akan papar butang audio.
- Hanya tukar nama fail; jangan tukar kunci (w01, w02, ...).
- Service worker akan cache audio secara automatik untuk kegunaan offline
  (selepas dimainkan sekali ketika online).
