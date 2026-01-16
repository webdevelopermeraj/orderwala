// renders/loginRenderer.js
import { auth } from '../firebase/firebase-config.js';
import { signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/11.9.1/firebase-auth.js';

// SHOW STATIC MODAL ON PAGE LOAD
window.addEventListener("DOMContentLoaded", () => {
  const modal = document.createElement("div");
  modal.style = `
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0,0,0,0.6);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 9999;
  `;

  const modalContent = document.createElement("div");
  modalContent.style = `
    background: white;
    padding: 30px;
    border-radius: 10px;
    max-width: 420px;
    text-align: center;
    font-family: 'Inter', sans-serif;
    box-shadow: 0 5px 15px rgba(0,0,0,0.3);
  `;

  // ✅ Static content
  const logo = document.createElement("img");
  logo.src = "./img/Drlogo.png";
  logo.alt = "Clinic Logo";
  logo.style = "max-width: 100px; margin-bottom: 15px;";
  modalContent.appendChild(logo);

  const title = document.createElement("h2");
  title.textContent = "Welcome to SLAW – Taste the Art of Food";
  title.style = "margin-bottom: 10px; color: #d8bc3eff;";
  modalContent.appendChild(title);

  const desc = document.createElement("p");
  desc.textContent = "Experience the perfect blend of taste, quality, and ambiance at SLAW Restaurant — where every dish is prepared with passion and perfection.!";
  desc.style = "margin-bottom: 10px; font-size: 14px; color: #555;";
  modalContent.appendChild(desc);

  const address = document.createElement("p");
  address.innerHTML = "<strong>Shahganj Infotech</strong>";
  address.style = "font-size: 13px; color: #333;";
  modalContent.appendChild(address);

  const closeBtn = document.createElement("button");
  closeBtn.textContent = "Close";
  closeBtn.style = `
    margin-top: 20px;
    background: rgb(73, 124, 175);
    color: white;
    padding: 10px 20px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
  `;
  closeBtn.onclick = () => modal.remove();

  modalContent.appendChild(closeBtn);
  modal.appendChild(modalContent);
  document.body.appendChild(modal);
});

// LOGIN FUNCTION
window.login = function () {
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const errorBox = document.getElementById("error");
  const successBox = document.getElementById("success");

  // reset
  errorBox.style.display = "none";
  successBox.style.display = "none";
  errorBox.textContent = "";
  successBox.textContent = "";

  if (!email || !password) {
    errorBox.textContent = "Please enter both email and password.";
    errorBox.style.display = "block";   // ⭐ THIS LINE
    return;
  }

  signInWithEmailAndPassword(auth, email, password)
    .then(() => {
  successBox.textContent = "Login successful!";
  successBox.style.display = "block";

  const spinner = document.getElementById("spinner");
  spinner.style.display = "block";   // ✅ show spinner

  setTimeout(() => {
    window.location.href = "index.html";
  }, 1200); // spinner visible rahe
})

    .catch(() => {
      errorBox.textContent = "Invalid email or password.";
      errorBox.style.display = "block";   // ⭐ THIS LINE
    });
};
