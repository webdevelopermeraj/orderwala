// ===============================
// 🔄 SPINNER + NAVIGATION
// ===============================
function showSpinnerAndGo(url){
  const spinner = document.getElementById("pageSpinner");
  if (spinner) spinner.style.display = "block";

  setTimeout(() => {
    window.location.href = url;
  }, 700);
}

function goToNewOrders() {
  showSpinnerAndGo("neworder.html");
}

function goToMenu() {
  showSpinnerAndGo("menus.html");
}

function goToReports() {
  showSpinnerAndGo("Reports.html");
}
function goToSettings() {
  showSpinnerAndGo("settings.html");
}


// ===============================
// 📅 DATE HELPER (Firestore-safe)
// ===============================
function isToday(dateValue) {
  let date;

  if (dateValue?.toDate) {
    date = dateValue.toDate();      // Firestore Timestamp
  } else {
    date = new Date(dateValue);     // JS Date / string
  }

  const today = new Date();
  today.setHours(0,0,0,0);
  date.setHours(0,0,0,0);

  return date.getTime() === today.getTime();
}


// ===============================
// 🚪 LOGOUT FUNCTION
// ===============================
function logout() {
  Swal.fire({
    title: "Are you sure?",
    text: "You will be logged out of your account",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, Logout",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        const { signOut } = await import(
          "https://www.gstatic.com/firebasejs/11.9.1/firebase-auth.js"
        );
        const { auth } = await import("../firebase/firebase-config.js");

        await signOut(auth);

        Swal.fire({
          icon: "success",
          title: "Logged Out",
          text: "You have been logged out successfully",
          timer: 1500,
          showConfirmButton: false,
        });

        setTimeout(() => {
          window.location.href = "login.html";
        }, 1500);
      } catch (error) {
        console.error("Logout failed:", error);
        Swal.fire({
          icon: "error",
          title: "Logout Failed",
          text: "Please try again",
        });
      }
    }
  });
}


// ===============================
// 🔋 FIRESTORE STORAGE USAGE
// ===============================
async function calculateFirestoreUsage() {
  try {
    const { getDocs, collection } =
      await import("https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js");
    const { db } = await import("../firebase/firebase-config.js");

    const collections = ["completedOrders", "menu", "tableOrders"];
    let totalSize = 0;

    for (let col of collections) {
      const snapshot = await getDocs(collection(db, col));
      snapshot.forEach(doc => {
        const jsonStr = JSON.stringify(doc.data());
        totalSize += new Blob([jsonStr]).size;
      });
    }

    const usedKB = (totalSize / 1024).toFixed(2);
    const totalKB = (1073741824 / 1024).toFixed(2);
    const percent = ((usedKB / totalKB) * 100).toFixed(2);

    const progressBar = document.getElementById("dbProgress");
    const progressLabel = document.getElementById("dbProgressLabel");

    if (progressBar && progressLabel) {
      progressBar.style.width = percent + "%";
      progressBar.style.background =
        percent < 80 ? "#4caf50" :
        percent < 95 ? "#ff9800" : "#f44336";

      progressLabel.textContent =
        `${usedKB} Token / ${totalKB} Token (${percent}%)`;
    }
  } catch (err) {
    console.error("Error calculating Firestore usage:", err);
  }
}


// ===============================
// 📊 TODAY DASHBOARD STATS
// ===============================
async function loadTodayStats() {
  try {
    const { getDocs, collection } =
      await import("https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js");
    const { db } = await import("../firebase/firebase-config.js");

    // 🔹 COMPLETED ORDERS (movedAt)
    const completedSnap = await getDocs(collection(db, "completedOrders"));

    let todaySales = 0;
    let todayOrders = 0;

    completedSnap.forEach(doc => {
      const data = doc.data();
      if (!data.movedAt) return;

      if (isToday(data.movedAt)) {
        todayOrders += 1;
        todaySales += Number(data.total) || 0;
      }
    });

    // 🔹 TOTAL MENU
    const menuSnap = await getDocs(collection(db, "menu"));

    // 🔹 PENDING ORDERS
    const tableOrdersSnap = await getDocs(collection(db, "tableOrders"));

    // 🔹 UI UPDATE
    document.getElementById("todaySales").textContent =
      `AED ${todaySales.toFixed(2)}`;

    document.getElementById("todayOrders").textContent =
      todayOrders;

    document.getElementById("totalMenu").textContent =
      menuSnap.size;

    document.getElementById("pendingOrder").textContent =
      tableOrdersSnap.size;

  } catch (error) {
    console.error("Dashboard stats error:", error);
  }
}

// Full screen


// ===============================
// 🚀 PAGE LOAD
// ===============================
window.onload = () => {
  calculateFirestoreUsage();
  loadTodayStats();
};
