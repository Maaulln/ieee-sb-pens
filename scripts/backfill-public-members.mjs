import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { initializeApp, getApps } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getFirestore, setDoc, updateDoc } from "firebase/firestore";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const raw = fs.readFileSync(filePath, "utf8");
  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const value = trimmed.slice(idx + 1).trim();
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env.local"));

const app = getApps().length
  ? getApps()[0]
  : initializeApp({
      apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
      authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
      appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    });

const auth = getAuth(app);
const db = getFirestore(app);

const users = [
  { email: "koor.seed@ieesbpens.com", password: "SeedPass123!", name: "Koordinator IEEE", role: "Koordinator", division: "Web Developer" },
  { email: "andi.seed@ieesbpens.com", password: "SeedPass123!", name: "Andi Pratama", role: "Anggota", division: "Education and Research" },
  { email: "bunga.seed@ieesbpens.com", password: "SeedPass123!", name: "Bunga Kartika", role: "Anggota", division: "Human Capital" },
  { email: "cahyo.seed@ieesbpens.com", password: "SeedPass123!", name: "Cahyo Nugroho", role: "Anggota", division: "Public Relations & Partnership" },
  { email: "dita.seed@ieesbpens.com", password: "SeedPass123!", name: "Dita Lestari", role: "Anggota", division: "Creative Media & Information" },
  { email: "eko.seed@ieesbpens.com", password: "SeedPass123!", name: "Eko Saputra", role: "Anggota", division: "Web Developer" },
];

for (const u of users) {
  const cred = await signInWithEmailAndPassword(auth, u.email, u.password);
  await setDoc(
    doc(db, "publicMembers", cred.user.uid),
    {
      name: u.name,
      role: u.role,
      division: u.division,
      photoURL: "",
    },
    { merge: true },
  );

  await setDoc(
    doc(db, "users", cred.user.uid),
    {
      photoURL: "",
      division: u.division,
    },
    { merge: true },
  );
  await signOut(auth);
}

const koor = await signInWithEmailAndPassword(auth, "koor.seed@ieesbpens.com", "SeedPass123!");
const koorUid = koor.user.uid;

const webdevDocIds = {
  events: [
    "event-workshop-pcb-2026",
    "event-volunteer-day-2026",
    "event-research-sharing-03",
    "event-leadership-bootcamp",
    "event-upcoming-ai-workshop",
  ],
  kas: ["kas-001", "kas-002", "kas-003"],
  prestasi: ["prestasi-001", "prestasi-002"],
  kontribusi: [
    `${koorUid}_placeholder`,
  ],
};

for (const id of webdevDocIds.events) {
  await setDoc(doc(db, "events", id), { division: "Web Developer" }, { merge: true });
}
for (const id of webdevDocIds.kas) {
  await setDoc(doc(db, "kas", id), { division: "Web Developer" }, { merge: true });
}
for (const id of webdevDocIds.prestasi) {
  await setDoc(doc(db, "prestasi", id), { division: "Web Developer" }, { merge: true });
}

for (const id of [
  "CgOBNcz5vWvKDSwHR9Aq",
  "G87uLh7I8X9vYt61tBQQ",
  "L3ZfSFxFm5K8Y9m65ng0",
  "s8XkJTu4mF9Wl1n2PqEe",
]) {
  try {
    await updateDoc(doc(db, "kontribusi", id), { division: "Web Developer" });
  } catch {}
}

await signOut(auth);
console.log("Backfill selesai");
