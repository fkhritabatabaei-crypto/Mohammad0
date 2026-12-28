// 1) اطلاعات پروژه Firebase خود را در پایین جایگزین کنید.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
const configured = !Object.values(firebaseConfig).some(v => v.startsWith("YOUR_"));
const form = document.querySelector("#wishForm");
const nameInput = document.querySelector("#name");
const messageInput = document.querySelector("#message");
const statusBox = document.querySelector("#status");
const wishesBox = document.querySelector("#wishes");
const countBox = document.querySelector("#wishCount");
const counter = document.querySelector("#counter");
const submitBtn = document.querySelector("#submitBtn");
const fa = n => new Intl.NumberFormat("fa-IR").format(n);
messageInput.addEventListener("input", () => counter.textContent = `${fa(messageInput.value.length)} / ۳۰۰`);

function showWish(data) {
  const card = document.createElement("article"); card.className = "wish";
  const msg = document.createElement("p"); msg.textContent = data.message || "";
  const author = document.createElement("strong"); author.textContent = data.name || "یک دوست ناشناس";
  const time = document.createElement("time");
  if (data.createdAt?.toDate) time.textContent = new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium"}).format(data.createdAt.toDate());
  card.append(msg, author, time); return card;
}
function demoMode() {
  wishesBox.innerHTML = "";
  const demo = [
    {name:"یک دوست کریسمسی",message:"آرزو می‌کنم هیچ‌کس در این روزها احساس تنهایی نکند و دل همه گرم باشد."},
    {name:"محمد",message:"امیدوارم سال جدید پر از سلامتی، آرامش و اتفاق‌های قشنگ برای همه باشد."}
  ];
  demo.forEach(d=>wishesBox.append(showWish(d)));
  countBox.textContent = `${fa(demo.length)} پیام نمونه`;
  statusBox.textContent = "برای فعال‌شدن پیام‌های مشترک، تنظیم Firebase را طبق راهنما کامل کن.";
}
if (!configured) {
  demoMode();
} else {
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const wishesRef = collection(db,"wishes");
  onSnapshot(query(wishesRef,orderBy("createdAt","desc")), snap => {
    wishesBox.innerHTML = "";
    if (snap.empty) wishesBox.innerHTML = '<div class="empty">اولین آرزو را تو روی درخت بگذار! ✨</div>';
    snap.forEach(doc => wishesBox.append(showWish(doc.data())));
    countBox.textContent = `${fa(snap.size)} پیام`;
  }, err => statusBox.textContent = "دریافت پیام‌ها ناموفق بود. تنظیمات پایگاه داده را بررسی کن.");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const message = messageInput.value.trim();
    const name = nameInput.value.trim().slice(0,28);
    if (!message) return;
    submitBtn.disabled = true; statusBox.textContent = "در حال آویزان‌کردن آرزویت...";
    try {
      await addDoc(wishesRef,{name,message:message.slice(0,300),createdAt:serverTimestamp()});
      messageInput.value = ""; counter.textContent = "۰ / ۳۰۰";
      statusBox.textContent = "آرزویت با موفقیت روی درخت قرار گرفت 🎄";
    } catch (err) {
      statusBox.textContent = "ارسال انجام نشد. اتصال و قوانین Firebase را بررسی کن.";
    } finally { submitBtn.disabled = false; }
  });
}
if (!configured) form.addEventListener("submit", e => {
  e.preventDefault(); statusBox.textContent = "برای ثبت عمومی پیام‌ها، ابتدا Firebase را طبق راهنما متصل کن.";
});
