// Menambahkan AdMob App ID ke proyek Android setelah "cap add android".
// Default memakai App ID test Google. Ganti lewat: ADMOB_APP_ID=ca-app-pub-xxx~yyy npm run android:setup
const fs = require("fs");
const path = require("path");
const APP_ID = process.env.ADMOB_APP_ID || "ca-app-pub-3940256099942544~3347511713";
const res = path.join("android", "app", "src", "main");

const manifestPath = path.join(res, "AndroidManifest.xml");
let m = fs.readFileSync(manifestPath, "utf8");
if (!m.includes("com.google.android.gms.ads.APPLICATION_ID")) {
  m = m.replace("</application>",
    '    <meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="@string/admob_app_id"/>\n    </application>');
  fs.writeFileSync(manifestPath, m);
}

const stringsPath = path.join(res, "res", "values", "strings.xml");
let s = fs.readFileSync(stringsPath, "utf8");
if (!s.includes("admob_app_id")) {
  s = s.replace("</resources>", '    <string name="admob_app_id">' + APP_ID + "</string>\n</resources>");
  fs.writeFileSync(stringsPath, s);
}
console.log("AdMob App ID dipasang:", APP_ID);
