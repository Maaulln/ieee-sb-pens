import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { initializeApp, getApps } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, getFirestore, setDoc } from "firebase/firestore";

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
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env.local"));

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

for (const [k, v] of Object.entries(firebaseConfig)) {
  if (!v) {
    throw new Error(`Missing Firebase env: ${k}`);
  }
}

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const now = new Date().toISOString();
const seedUsers = [
  {
    key: "koor",
    name: "Koordinator IEEE",
    email: "koor.seed@ieesbpens.com",
    nrp: "10000001",
    role: "koor",
    division: "Web Developer",
    password: "SeedPass123!",
  },
  {
    key: "anggota1",
    name: "Andi Pratama",
    email: "andi.seed@ieesbpens.com",
    nrp: "10000002",
    role: "anggota",
    division: "Education and Research",
    password: "SeedPass123!",
  },
  {
    key: "anggota2",
    name: "Bunga Kartika",
    email: "bunga.seed@ieesbpens.com",
    nrp: "10000003",
    role: "anggota",
    division: "Human Capital",
    password: "SeedPass123!",
  },
  {
    key: "anggota3",
    name: "Cahyo Nugroho",
    email: "cahyo.seed@ieesbpens.com",
    nrp: "10000004",
    role: "anggota",
    division: "Public Relations & Partnership",
    password: "SeedPass123!",
  },
  {
    key: "anggota4",
    name: "Dita Lestari",
    email: "dita.seed@ieesbpens.com",
    nrp: "10000005",
    role: "anggota",
    division: "Creative Media & Information",
    password: "SeedPass123!",
  },
  {
    key: "anggota5",
    name: "Eko Saputra",
    email: "eko.seed@ieesbpens.com",
    nrp: "10000006",
    role: "anggota",
    division: "Web Developer",
    password: "SeedPass123!",
  },
];

async function upsertSeedUser(userSeed) {
  let credential;
  try {
    credential = await signInWithEmailAndPassword(auth, userSeed.email, userSeed.password);
  } catch (error) {
    const code = String(error?.code || "");
    if (code === "auth/user-not-found" || code === "auth/invalid-credential") {
      credential = await createUserWithEmailAndPassword(auth, userSeed.email, userSeed.password);
    } else if (code === "auth/wrong-password") {
      throw new Error(`User exists with different password: ${userSeed.email}`);
    } else {
      throw error;
    }
  }

  const uid = credential.user.uid;

  await setDoc(
    doc(db, "users", uid),
    {
      name: userSeed.name,
      email: userSeed.email,
      nrp: userSeed.nrp,
      role: userSeed.role,
      division: userSeed.division,
      photoURL: "",
      createdAt: now,
    },
    { merge: true },
  );

  await setDoc(
    doc(db, "publicMembers", uid),
    {
      name: userSeed.name,
      role: userSeed.role === "koor" ? "Koordinator" : "Anggota",
      division: userSeed.division,
      photoURL: "",
    },
    { merge: true },
  );

  await setDoc(
    doc(db, "nrpIndex", userSeed.nrp),
    {
      email: userSeed.email,
      uid,
      createdAt: now,
    },
    { merge: true },
  );

  await signOut(auth);
  return { ...userSeed, uid };
}

async function main() {
  const seededUsers = [];
  for (const userSeed of seedUsers) {
    const seeded = await upsertSeedUser(userSeed);
    seededUsers.push(seeded);
  }

  const byKey = Object.fromEntries(seededUsers.map((u) => [u.key, u]));
  const koor = byKey.koor;

  await signInWithEmailAndPassword(auth, koor.email, koor.password);

  const events = [
    {
      id: "event-workshop-pcb-2026",
      title: "Workshop PCB Design for Beginners",
      type: "Workshop",
      date: "28 March 2026",
      description: "Hands-on session introducing PCB design flow from schematic to Gerber export.",
      division: koor.division,
      published: true,
      createdAt: now,
    },
    {
      id: "event-volunteer-day-2026",
      title: "IEEE Volunteer Day at Local High School",
      type: "Community",
      date: "19 March 2026",
      description: "Members mentored students on electronics fundamentals and engineering pathways.",
      division: koor.division,
      published: true,
      createdAt: now,
    },
    {
      id: "event-research-sharing-03",
      title: "Internal Research Sharing Forum #03",
      type: "Research",
      date: "10 March 2026",
      description: "Cross-division lightning talks on AI, embedded systems, and sustainable tech.",
      division: koor.division,
      published: true,
      createdAt: now,
    },
    {
      id: "event-leadership-bootcamp",
      title: "Leadership and Project Management Bootcamp",
      type: "Development",
      date: "3 March 2026",
      description: "Focused training on team coordination, planning, and delivering branch initiatives.",
      division: koor.division,
      published: true,
      createdAt: now,
    },
    {
      id: "event-upcoming-ai-workshop",
      title: "Applied AI for Robotics",
      type: "Workshop",
      date: "20 April 2026",
      description: "Upcoming internal workshop on practical AI deployment for robotics projects.",
      division: koor.division,
      published: false,
      createdAt: now,
    },
  ];

  const kas = [
    {
      id: "kas-001",
      type: "pemasukan",
      amount: 2500000,
      description: "Iuran anggota bulan Maret",
      date: new Date("2026-03-05").toISOString(),
      division: koor.division,
      createdBy: koor.uid,
      createdAt: now,
    },
    {
      id: "kas-002",
      type: "pengeluaran",
      amount: 750000,
      description: "Pembelian komponen workshop",
      date: new Date("2026-03-12").toISOString(),
      division: koor.division,
      createdBy: koor.uid,
      createdAt: now,
    },
    {
      id: "kas-003",
      type: "pengeluaran",
      amount: 300000,
      description: "Konsumsi rapat koordinasi",
      date: new Date("2026-03-20").toISOString(),
      division: koor.division,
      createdBy: koor.uid,
      createdAt: now,
    },
  ];

  const prestasi = [
    {
      id: "prestasi-001",
      title: "Juara 2 Embedded Innovation Challenge",
      description: "Tim IEEE SB PENS meraih juara 2 pada kompetisi embedded tingkat nasional.",
      type: "tim",
      members: [byKey.anggota1.uid, byKey.anggota5.uid],
      division: koor.division,
      date: new Date("2026-02-14").toISOString(),
      attachment: "",
      createdAt: now,
    },
    {
      id: "prestasi-002",
      title: "Best Paper - Sustainable IoT",
      description: "Presentasi paper terbaik pada seminar teknologi berkelanjutan.",
      type: "individual",
      members: [byKey.anggota3.uid],
      division: koor.division,
      date: new Date("2026-01-21").toISOString(),
      attachment: "",
      createdAt: now,
    },
  ];

  const kontribusi = [
    {
      id: `${byKey.anggota1.uid}_event-workshop-pcb-2026`,
      userId: byKey.anggota1.uid,
      eventId: "event-workshop-pcb-2026",
      division: koor.division,
      hadir: true,
      catatan: "Menjadi fasilitator alat.",
      createdAt: now,
    },
    {
      id: `${byKey.anggota2.uid}_event-workshop-pcb-2026`,
      userId: byKey.anggota2.uid,
      eventId: "event-workshop-pcb-2026",
      division: koor.division,
      hadir: true,
      catatan: "",
      createdAt: now,
    },
    {
      id: `${byKey.anggota3.uid}_event-volunteer-day-2026`,
      userId: byKey.anggota3.uid,
      eventId: "event-volunteer-day-2026",
      division: koor.division,
      hadir: false,
      catatan: "Izin kuliah.",
      createdAt: now,
    },
    {
      id: `${byKey.anggota4.uid}_event-research-sharing-03`,
      userId: byKey.anggota4.uid,
      eventId: "event-research-sharing-03",
      division: koor.division,
      hadir: true,
      catatan: "Presentasi desain konten.",
      createdAt: now,
    },
  ];

  for (const item of events) {
    await setDoc(doc(db, "events", item.id), item, { merge: true });
  }
  for (const item of kas) {
    await setDoc(doc(db, "kas", item.id), item, { merge: true });
  }
  for (const item of prestasi) {
    await setDoc(doc(db, "prestasi", item.id), item, { merge: true });
  }
  for (const item of kontribusi) {
    await setDoc(doc(db, "kontribusi", item.id), item, { merge: true });
  }

  await signOut(auth);

  console.log("Seed selesai.");
  console.log("Kredensial koor:");
  console.log(`- NRP: ${koor.nrp}`);
  console.log(`- Email: ${koor.email}`);
  console.log(`- Password: ${koor.password}`);
  console.log("");
  console.log("Akun anggota:");
  for (const userSeed of seededUsers.filter((u) => u.role === "anggota")) {
    console.log(`- ${userSeed.name} | NRP ${userSeed.nrp} | ${userSeed.email} | ${userSeed.password}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
