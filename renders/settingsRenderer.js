import { auth, db } from "../firebase/firebase-config.js";
import {
  signOut
} from "https://www.gstatic.com/firebasejs/11.9.1/firebase-auth.js";

import {
  collection,
  getDocs,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js";

/* ================= DOM ================= */
const spinner = document.getElementById("pageSpinner");

/* ================= HELPERS ================= */
function showSpinner() {
  if (spinner) spinner.style.display = "block";
}

function hideSpinner() {
  if (spinner) spinner.style.display = "none";
}

/* ================= NAVIGATION ================= */
window.goBack = function () {
  history.back();
};

/* ================= LOGOUT (CURRENT DEVICE ONLY) ================= */
window.logoutUser = async function () {
  const res = await Swal.fire({
    title: "Logout?",
    text: "You will be logged out from this device.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d4af37",
    cancelButtonColor: "#555",
    confirmButtonText: "Yes, Logout"
  });

  if (!res.isConfirmed) return;

  try {
    showSpinner();
    await signOut(auth);
    window.location.href = "index.html";
  } catch (err) {
    Swal.fire("Error", err.message || "Logout failed", "error");
  } finally {
    hideSpinner();
  }
};

/* ================= CLEAR ALL COMPLETED ORDERS ================= */
window.clearOrders = async function () {
  const res = await Swal.fire({
    title: "Clear all completed orders?",
    text: "This action cannot be undone.",
    icon: "error",
    showCancelButton: true,
    confirmButtonColor: "#c0392b",
    cancelButtonColor: "#555",
    confirmButtonText: "Yes, Delete All"
  });

  if (!res.isConfirmed) return;

  try {
    showSpinner();

    const snap = await getDocs(collection(db, "completedOrders"));

    if (snap.empty) {
      Swal.fire(
        "No Orders",
        "There are no completed orders to delete.",
        "info"
      );
      return;
    }

    await Promise.all(
      snap.docs.map((d) =>
        deleteDoc(doc(db, "completedOrders", d.id))
      )
    );

    Swal.fire(
      "Success",
      "All completed orders have been cleared.",
      "success"
    );

  } catch (err) {
    console.error(err);
    Swal.fire(
      "Error",
      err.message || "Failed to clear orders.",
      "error"
    );
  } finally {
    hideSpinner();
  }
};

/* ================= NOTES ================= */
/*
  - Simple admin controls only
  - Manual order handling
  - No auto accept logic
*/
