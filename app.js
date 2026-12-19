import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const home = document.querySelector("#home");
const letter = document.querySelector("#letter-view");
document.querySelector("#open-letter").addEventListener("click", () => {
  home.classList.add("hidden");
  letter.classList.remove("hidden");
  window.scrollTo({top:0,behavior:"smooth"});
});
document.querySelector("#back-home").addEventListener("click", () => {
  letter.classList.add("hidden");
  home.classList.remove("hidden");
  window.scrollTo({top:0,behavior:"smooth"});
});

const form = document.querySelector("#registration-form");
const result = document.querySelector("#result");
const buttons = [...form.querySelectorAll("button")];
const configured = firebaseConfig.apiKey !== "COLE_SUA_API_KEY" && firebaseConfig.projectId !== "SEU-PROJETO";

function show(text, kind="") { result.textContent = text; result.className = `result ${kind}`; }

if (!configured) {
  show("O convite está pronto. Para registrar os votos, primeiro conecte seu projeto Firebase seguindo o guia.", "error");
} else {
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const vote = event.submitter?.value;
    const nickname = document.querySelector("#nickname").value.trim();
    if (!["SIM","NÃO"].includes(vote) || !/^[A-Za-z0-9_]{3,16}$/.test(nickname)) {
      show("Confira o nickname: use de 3 a 16 letras, números ou underline.", "error"); return;
    }
    buttons.forEach(b => b.disabled = true);
    show("Registrando sua resposta...");
    try {
      await addDoc(collection(db,"cadastros"), {nickname, vote, createdAt:serverTimestamp()});
      form.hidden = true;
      show(vote === "SIM" ? "𖤐 Seu convite foi aceito. Seja bem-vindo ao NECROMANCY!" :
        "Sua resposta foi registrada. As portas de NECROMANCY continuarão abertas.", "success");
    } catch (e) {
      console.error(e);
      show("Não foi possível registrar. Verifique a configuração do Firebase e tente novamente.", "error");
      buttons.forEach(b => b.disabled = false);
    }
  });
}
