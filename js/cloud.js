/* ==========================================================
   Cloud: Google sign-in (Firebase Auth), progress sync, projects and pens (Firestore)
   Loaded as a module after app.js. Exposes window.Cloud and fires an "auth" event whenever
   the signed-in user changes. Without window.FIREBASE_CONFIG it stays disabled.

   Firestore layout (rules in firestore.rules):
     users/{uid}       { progress, drafts, name, updatedAt }  ← Store.data and Store.drafts
     projects/{id}     { ownerId, title, createdAt, updatedAt }                       ← folders, always private
     pens/{id}         { ownerId, ownerName, projectId, title, mode, libs, files, public, createdAt, updatedAt }
     pens/{id}/versions/{vid}  { title, libs, files, savedAt }                    ← one per save, owner only
     teachers/{email}  {}                                                          ← approved teachers (added by the site owner)
     classes/{id}      { teacherId, teacherName, name, studentEmails, createdAt }
     challenges/{id}   { teacherId, title, description, questions (with answers), updatedAt }
     assignments/{id}  { teacherId, classId, className, studentEmails, title, description, questions, mode, dueAt, reveal, live }
       private/key     { answers }        submissions/{uid}  { answers, live, startedAt, submitted, submittedAt, grade }
       board/{uid}     { name, score, max, timeMs, pending }
   ========================================================== */

const SDK = "https://www.gstatic.com/firebasejs/13.2.0/";
const config = window.FIREBASE_CONFIG;
const emit = () => window.dispatchEvent(new CustomEvent("auth"));

if (!config) {
  window.Cloud = { enabled: false, user: null, ready: Promise.resolve() };
  emit();
} else {
  const [{ initializeApp }, A, F] = await Promise.all([
    import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js"), import(SDK + "firebase-firestore.js"),
  ]);
  const app = initializeApp(config);
  const auth = A.getAuth(app);
  const db = F.getFirestore(app);
  const projects = F.collection(db, "projects");
  const pens = F.collection(db, "pens");

  let user = null, unsub = null, timer = null, lastPushed = "";
  let markReady;
  const ready = new Promise((r) => (markReady = r));

  // JSON with sorted keys, so local and Firestore copies compare equal regardless of key order
  const stable = (v) => JSON.stringify(v, (k, x) => x && typeof x === "object" && !Array.isArray(x)
    ? Object.keys(x).sort().reduce((o, key) => ((o[key] = x[key]), o), {}) : x);
  const ms = (t) => (t && t.toMillis ? t.toMillis() : Date.now()); // pending serverTimestamp() reads as null
  // Firestore writes wait for the server forever when it can't be reached (offline, or a blocker extension
  // stopping the connection). Give up after a while so the page can say so instead of spinning.
  const timeout = (promise, secs) => Promise.race([promise, new Promise((_, no) => setTimeout(() => {
    const e = new Error("Firestore didn't answer within " + secs + "s"); e.code = "timeout"; no(e);
  }, secs * 1000))]);

  /* ---------- Progress sync ---------- */
  // Combine two progress records without losing anything either side earned. a is this browser's, b is
  // Firestore's. Where they only disagree (last lesson, a tied quiz), b wins: if each side preferred its own
  // copy, two open tabs would keep overwriting each other forever, a Firestore write each time.
  function mergeProgress(a, b) {
    const out = Object.assign(Store.blank(), { last: b.last || a.last || null });
    for (const s of [b, a]) {
      for (const k in s.lessons || {}) out.lessons[k] = Math.min(out.lessons[k] || Infinity, s.lessons[k]);
      for (const k in s.challenges || {}) out.challenges[k] = Math.min(out.challenges[k] || Infinity, s.challenges[k]);
      for (const k in s.quizzes || {}) { const q = s.quizzes[k], p = out.quizzes[k]; if (!p || q.score > p.score) out.quizzes[k] = q; }
    }
    out.days = [...new Set([...(a.days || []), ...(b.days || [])])].sort().slice(-90);
    // Same totals Store awards: 20 per lesson, 30 per challenge, 5 per point of best quiz score
    out.xp = 20 * Object.keys(out.lessons).length + 30 * Object.keys(out.challenges).length +
      5 * Object.values(out.quizzes).reduce((n, q) => n + q.score, 0);
    return out;
  }

  const userRef = () => F.doc(db, "users", user.uid);
  const localState = () => stable({ p: Store.data, d: Store.drafts });

  // Safety brake: a sync that writes more than 30 times in 2 minutes is stuck in a loop. Stop syncing
  // for this visit rather than use up the project's daily Firestore quota (20,000 writes on the free plan).
  let recentPushes = [], braked = false;
  async function push() {
    clearTimeout(timer); timer = null;
    if (!user || braked) return;
    const s = localState();
    if (s === lastPushed) return;
    const now = Date.now();
    recentPushes = recentPushes.filter((t) => now - t < 120000).concat(now);
    if (recentPushes.length > 30) {
      braked = true;
      console.warn("[cloud] progress sync paused: too many writes in a short time (is the site open in several tabs?)");
      return;
    }
    lastPushed = s;
    try {
      await F.setDoc(userRef(), { progress: Store.data, drafts: Store.drafts, name: user.displayName || "", updatedAt: F.serverTimestamp() });
    } catch (e) {
      lastPushed = "";
      console.warn("[cloud] progress sync failed", e);
      U.toast("Couldn't sync your progress. It's still saved in this browser.", "bad");
    }
  }
  const schedule = () => { if (user) { clearTimeout(timer); timer = setTimeout(push, 1500); } };

  window.addEventListener("progress", (e) => {
    const src = e.detail && e.detail.source;
    if (src === "remote" || src === "signout") return;
    if (src === "reset") push(); else schedule();
  });
  window.addEventListener("drafts", schedule);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && timer) push(); });

  // Merge whatever is in Firestore (first load, or another device) into this browser, then write back the union
  function listen() {
    unsub = F.onSnapshot(userRef(), (snap) => {
      if (snap.metadata.hasPendingWrites) return;
      if (timer) return; // a local change is about to be written; that write's snapshot comes next
      const remote = snap.exists() ? snap.data() : {};
      const p = mergeProgress(Store.data, remote.progress || {});
      // Drafts: Firestore's copy wins for a challenge both sides have (see mergeProgress), local-only ones are kept
      const d = Object.assign({}, Store.drafts, remote.drafts || {});
      const merged = stable({ p, d });
      lastPushed = stable({ p: remote.progress, d: remote.drafts || {} });
      if (merged !== localState()) Store.replace(p, d, "remote");
      if (merged !== lastPushed) push();
    }, (e) => console.warn("[cloud] listen failed", e));
  }

  /* ---------- Projects (folders) and pens ---------- */
  const need = () => { if (!user) throw new Error("Sign in to save pens"); };
  const withTimes = (d) => { const x = d.data(); return Object.assign({ id: d.id }, x, { createdAt: ms(x.createdAt), updatedAt: ms(x.updatedAt) }); };
  const newest = (a, b) => b.updatedAt - a.updatedAt;
  const mine = (col) => F.getDocs(F.query(col, F.where("ownerId", "==", user.uid))).then((s) => s.docs.map(withTimes).sort(newest));
  const versionsOf = (penId) => F.collection(db, "pens", penId, "versions");
  // Deletes in batches of 450 (Firestore's limit is 500), in order, so a pen goes after its versions
  const deleteAll = async (refs) => {
    for (let i = 0; i < refs.length; i += 450) {
      const batch = F.writeBatch(db);
      refs.slice(i, i + 450).forEach((r) => batch.delete(r));
      await batch.commit();
    }
  };
  const penRefs = async (id) => (await F.getDocs(versionsOf(id))).docs.map((d) => d.ref).concat(F.doc(pens, id));
  // Resolves to null when the doc doesn't exist or is private to someone else
  const getOrNull = async (ref) => {
    try { const d = await F.getDoc(ref); return d.exists() ? withTimes(d) : null; }
    catch (e) { if (e.code === "permission-denied") return null; throw e; }
  };

  window.Cloud = {
    enabled: true,
    user: null,
    ready,
    async signIn() {
      try {
        await A.signInWithPopup(auth, new A.GoogleAuthProvider());
        if (!window.Cloud.user) await new Promise((r) => window.addEventListener("auth", r, { once: true }));
        U.toast("Signed in. Your progress now syncs to your Google account.", "ok");
      } catch (e) {
        if (e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request") return;
        console.warn("[cloud] sign-in failed", e);
        U.toast(e.code === "auth/unauthorized-domain" ? "This site's domain isn't authorized in Firebase yet" : "Sign-in failed. Please try again.", "bad");
      }
    },
    // A fresh Firebase ID token, for the AI tutor endpoint (api/tutor.js)
    async idToken() { return user ? user.getIdToken() : null; },
    async signOut() {
      await push();
      await A.signOut(auth);
      U.toast("Signed out");
    },
    listProjects() { need(); return mine(projects); },
    getProject(id) { return getOrNull(F.doc(projects, id)); },
    async createProject(title) {
      need();
      const ref = await timeout(F.addDoc(projects, { ownerId: user.uid, title: String(title || "Untitled project").slice(0, 100), createdAt: F.serverTimestamp(), updatedAt: F.serverTimestamp() }), 20);
      return ref.id;
    },
    renameProject(id, title) { need(); return F.updateDoc(F.doc(projects, id), { title: String(title).slice(0, 100), updatedAt: F.serverTimestamp() }); },
    // Deletes the project and every pen in it, with their history
    async deleteProject(id) {
      need();
      const refs = [];
      for (const p of (await mine(pens)).filter((x) => x.projectId === id)) refs.push(...await penRefs(p.id));
      await deleteAll(refs.concat(F.doc(projects, id)));
    },

    listPens() { need(); return mine(pens); },
    getPen(id) { return getOrNull(F.doc(pens, id)); },
    // Updates the pen if you own it, otherwise creates one in p.projectId (also how copying someone's pen works).
    // Every save also adds a version to the pen's history. Resolves to its id.
    async savePen(p) {
      need();
      const body = {
        title: String(p.title || "Untitled pen").slice(0, 100), mode: p.mode, libs: p.libs || [],
        files: { html: p.files.html || "", css: p.files.css || "", js: p.files.js || "" },
        public: !!p.public, updatedAt: F.serverTimestamp(),
      };
      let id = p.id;
      if (id && p.ownerId === user.uid) await timeout(F.updateDoc(F.doc(pens, id), body), 20);
      else {
        // The id exists before the write, so a save that times out but lands later isn't lost track of
        const ref = F.doc(pens);
        await timeout(F.setDoc(ref, Object.assign(body, { ownerId: user.uid, ownerName: user.displayName || "", projectId: p.projectId, createdAt: F.serverTimestamp() })), 20);
        id = ref.id;
      }
      F.updateDoc(F.doc(projects, p.projectId), { updatedAt: F.serverTimestamp() }).catch(() => {});
      // The History copy is extra: it doesn't hold up the save
      F.addDoc(versionsOf(id), { title: body.title, libs: body.libs, files: body.files, savedAt: F.serverTimestamp() }).catch((e) => {
        console.warn("[cloud] couldn't add to history", e);
        if (e.code === "permission-denied") U.toast("Saved, but not added to History: publish the latest firestore.rules in Firebase", "bad");
      });
      return id;
    },
    async deletePen(id) { need(); await deleteAll(await penRefs(id)); },
    async clearVersions(penId) { need(); await deleteAll((await F.getDocs(versionsOf(penId))).docs.map((d) => d.ref)); },
    // A pen's saved versions, newest first (owner only)
    async listVersions(penId) {
      const snap = await F.getDocs(F.query(versionsOf(penId), F.orderBy("savedAt", "desc"), F.limit(50)));
      return snap.docs.map((d) => Object.assign({ id: d.id }, d.data(), { savedAt: ms(d.data().savedAt) }));
    },
  };

  /* ---------- Classroom: classes, challenges, assignments, grades, leaderboards ---------- */
  // Firestore Timestamps anywhere in a doc become milliseconds; pending server times are estimated
  const plain = (v) => v && typeof v.toMillis === "function" ? v.toMillis()
    : Array.isArray(v) ? v.map(plain)
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)])) : v;
  const snapData = (d) => Object.assign({ id: d.id }, plain(d.data({ serverTimestamps: "estimate" })));
  const ref = (...path) => F.doc(db, ...path);
  const col = (...path) => F.collection(db, ...path);
  const stamp = () => F.serverTimestamp();
  const myEmail = () => (user.email || "").toLowerCase();
  const list = async (q) => (await F.getDocs(q)).docs.map(snapData);
  const one = async (r) => {
    try { const d = await F.getDoc(r); return d.exists() ? snapData(d) : null; }
    catch (e) { if (e.code === "permission-denied") return null; throw e; }
  };
  const onDoc = (r, cb) => F.onSnapshot(r, (d) => cb(d.exists() ? snapData(d) : null), (e) => console.warn("[cloud] watch failed", e));
  const onQuery = (q, cb) => F.onSnapshot(q, (s) => cb(s.docs.map(snapData)), (e) => console.warn("[cloud] watch failed", e));
  // Firestore refuses `undefined`, so drop it (and copy) before writing
  const clean = (v) => JSON.parse(JSON.stringify(v, (k, x) => (x === undefined ? null : x)));
  const mySub = (aid) => ref("assignments", aid, "submissions", user.uid);

  const classroom = {
    // Classes (a teacher's own; a student's are the ones listing their email)
    teachingClasses: () => list(F.query(col("classes"), F.where("teacherId", "==", user.uid))),
    myClasses: () => list(F.query(col("classes"), F.where("studentEmails", "array-contains", myEmail()))),
    getClass: (id) => one(ref("classes", id)),
    createClass: async (name) => (await F.addDoc(col("classes"), { teacherId: user.uid, teacherName: user.displayName || "", name, studentEmails: [], createdAt: stamp() })).id,
    async updateClass(id, data) {
      await F.updateDoc(ref("classes", id), data);
      // Each assignment keeps a copy of the class's name and student list (its security rules check the list)
      const copy = {};
      if (data.studentEmails) copy.studentEmails = data.studentEmails;
      if (data.name) copy.className = data.name;
      for (const a of await classroom.classAssignments(id)) await F.updateDoc(ref("assignments", a.id), copy);
    },
    async deleteClass(id) {
      for (const a of await classroom.classAssignments(id)) await classroom.deleteAssignment(a.id);
      await F.deleteDoc(ref("classes", id));
    },

    // Challenges: the teacher's library, answers included (students never read these)
    myChallenges: () => list(F.query(col("challenges"), F.where("teacherId", "==", user.uid))),
    getChallenge: (id) => one(ref("challenges", id)),
    async saveChallenge(id, data) {
      const body = Object.assign(clean(data), { teacherId: user.uid, updatedAt: stamp() });
      if (id) { await F.setDoc(ref("challenges", id), body); return id; }
      return (await F.addDoc(col("challenges"), body)).id;
    },
    deleteChallenge: (id) => F.deleteDoc(ref("challenges", id)),

    // Assigning copies the questions to the assignment; the answers go to a private doc only the
    // teacher can read (students can too once the teacher reveals them)
    async assign({ cls, challenge, mode, dueAt }) {
      const answers = {};
      const questions = challenge.questions.map((q) => {
        const { correct, sample, ...open } = q;
        answers[q.id] = q.type === "mcq" ? { correct } : q.type === "written" ? { sample: sample || "" } : {};
        return open;
      });
      const r = await F.addDoc(col("assignments"), clean({
        teacherId: user.uid, classId: cls.id, className: cls.name, studentEmails: cls.studentEmails || [],
        title: challenge.title, description: challenge.description || "", questions, mode, reveal: false,
        live: { state: "lobby", index: -1, startedAt: null, correct: null },
      }));
      await F.updateDoc(r, { dueAt: dueAt ? F.Timestamp.fromMillis(dueAt) : null, createdAt: stamp() });
      await F.setDoc(ref("assignments", r.id, "private", "key"), clean({ answers }));
      return r.id;
    },
    classAssignments: (classId) => list(F.query(col("assignments"), F.where("teacherId", "==", user.uid), F.where("classId", "==", classId))),
    myAssignments: () => list(F.query(col("assignments"), F.where("studentEmails", "array-contains", myEmail()))),
    getAssignment: (id) => one(ref("assignments", id)),
    watchAssignment: (id, cb) => onDoc(ref("assignments", id), cb),
    updateAssignment: (id, data) => F.updateDoc(ref("assignments", id), data),
    // Live game state: { state: "lobby" | "question" | "reveal" | "ended", index, startedAt, correct }
    setLive: (id, fields) => F.updateDoc(ref("assignments", id), Object.fromEntries(Object.entries(fields).map(([k, v]) => ["live." + k, v === "now" ? stamp() : v]))),
    async deleteAssignment(id) {
      const refs = [];
      for (const sub of ["submissions", "board", "private"]) (await F.getDocs(col("assignments", id, sub))).docs.forEach((d) => refs.push(d.ref));
      await deleteAll(refs.concat(ref("assignments", id)));
    },
    getKey: (id) => one(ref("assignments", id, "private", "key")),

    // A student's own submission
    getSubmission: (aid) => one(mySub(aid)),
    watchSubmission: (aid, cb) => onDoc(mySub(aid), cb),
    startSubmission: (aid, count) => F.setDoc(mySub(aid), {
      uid: user.uid, name: user.displayName || user.email || "Student", email: myEmail(), answers: Array(count).fill(null), live: {},
      startedAt: stamp(), submitted: false, submittedAt: null, updatedAt: stamp(),
    }),
    saveAnswers: (aid, answers) => F.updateDoc(mySub(aid), { answers: clean(answers), updatedAt: stamp() }),
    submit: (aid, answers) => F.updateDoc(mySub(aid), { answers: clean(answers), submitted: true, submittedAt: stamp(), updatedAt: stamp() }),
    liveAnswer: (aid, i, value) => F.updateDoc(mySub(aid), { ["live." + i]: { value: clean(value), at: stamp() }, updatedAt: stamp() }),

    // Teacher: everyone's submissions, grades and the leaderboard
    watchSubmissions: (aid, cb) => onQuery(col("assignments", aid, "submissions"), cb),
    setGrade: (aid, uid, grade) => F.updateDoc(ref("assignments", aid, "submissions", uid), { grade: clean(grade) }),
    watchBoard: (aid, cb) => onQuery(col("assignments", aid, "board"), cb),
    setBoard: (aid, uid, row) => F.setDoc(ref("assignments", aid, "board", uid), clean(row)),
  };
  window.Cloud.classroom = classroom;

  // Local progress belongs to whoever was signed in last; don't hand it to a different account
  A.onAuthStateChanged(auth, async (u) => {
    const owner = Prefs.get("cloudUid");
    if (unsub) { unsub(); unsub = null; }
    user = u;
    if (u) {
      if (owner && owner !== u.uid) Store.replace(Store.blank(), {}, "signout");
      Prefs.set("cloudUid", u.uid);
      listen();
    } else if (owner) {
      Prefs.set("cloudUid", null);
      Store.replace(Store.blank(), {}, "signout");
    }
    window.Cloud.user = u && { uid: u.uid, name: u.displayName || u.email || "You", email: u.email || "", photo: u.photoURL || "" };
    // Teachers are approved by the site owner: a doc in `teachers` named after their email
    window.Cloud.teacher = !!u && await F.getDoc(F.doc(db, "teachers", (u.email || "").toLowerCase())).then((d) => d.exists(), () => false);
    markReady();
    emit();
  });
}
