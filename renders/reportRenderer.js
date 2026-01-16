import { db } from "../firebase/firebase-config.js";
import {
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js";

/* ================= DOM ================= */
const totalSalesEl = document.getElementById("totalSales");
const totalOrdersEl = document.getElementById("totalOrders");
const totalMenusEl = document.getElementById("totalMenus");

const ordersTable = document.getElementById("ordersTable");
const itemsTable = document.getElementById("itemsTable");
const tableReport = document.getElementById("tableReport");

const monthEl = document.getElementById("monthSelect");
const yearEl = document.getElementById("yearSelect");

/* ================= HELPERS ================= */
function normalizeDate(ts) {
  if (!ts) return null;
  if (ts.toDate) return ts.toDate();          // Firestore Timestamp
  if (typeof ts === "string") return new Date(ts); // ISO string
  return new Date(ts);
}

function isSameMonthYear(date, month, year) {
  if (!date) return false;
  return (
    date.getMonth() === month &&
    date.getFullYear() === year
  );
}

/* ================= LOAD REPORTS ================= */
window.loadReports = async function () {
  try {
    ordersTable.innerHTML = "";
    itemsTable.innerHTML = "";
    tableReport.innerHTML = "";

    const ordersSnap = await getDocs(collection(db, "completedOrders"));
    const menuSnap = await getDocs(collection(db, "menu"));

    let totalSales = 0;
    let totalOrders = 0;

    const productQty = {};
    const tableOrders = {};

    const selectedMonth =
      monthEl.value !== "" ? Number(monthEl.value) : null;
    const selectedYear =
      yearEl.value !== "" ? Number(yearEl.value) : null;

    let ordersHTML = "";

    ordersSnap.forEach((docSnap) => {
      const d = docSnap.data();
      const orderDate = normalizeDate(d.createdAt || d.movedAt);

      /* 🔥 Month + Year Filter */
      if (selectedMonth !== null && selectedYear !== null) {
        if (!isSameMonthYear(orderDate, selectedMonth, selectedYear)) return;
      }

      totalOrders++;
      totalSales += Number(d.total) || 0;

      /* -------- Orders Table -------- */
      ordersHTML += `
        <tr>
          <td>${docSnap.id.slice(0, 6)}</td>
          <td>${d.tableNumber || "-"}</td>
          <td>AED ${(Number(d.total) || 0).toFixed(2)}</td>
          <td>${orderDate ? orderDate.toLocaleDateString("en-GB") : "-"}</td>
        </tr>
      `;

      /* -------- Table-wise Orders -------- */
      const table = d.tableNumber || "Unknown";
      tableOrders[table] = (tableOrders[table] || 0) + 1;

      /* -------- Product-wise Quantity -------- */
      if (Array.isArray(d.cart)) {
        d.cart.forEach((item) => {
          const name = item.name || "Unknown Item";
          const qty = Number(item.qty || 0);
          productQty[name] = (productQty[name] || 0) + qty;
        });
      }
    });

    /* ================= ORDERS TABLE ================= */
    ordersTable.innerHTML =
      ordersHTML || `<tr><td colspan="4">No orders found</td></tr>`;

    /* ================= SUMMARY ================= */
    totalSalesEl.textContent = `AED ${totalSales.toFixed(2)}`;
    totalOrdersEl.textContent = totalOrders;
    totalMenusEl.textContent = menuSnap.size;

    /* ================= TOP ITEMS ================= */
    if (!Object.keys(productQty).length) {
      itemsTable.innerHTML = `<tr><td colspan="2">No data</td></tr>`;
    } else {
      let itemsHTML = "";
      Object.entries(productQty)
        .sort((a, b) => b[1] - a[1])
        .forEach(([name, qty]) => {
          itemsHTML += `
            <tr>
              <td>${name}</td>
              <td>${qty}</td>
            </tr>
          `;
        });
      itemsTable.innerHTML = itemsHTML;
    }

    /* ================= TABLE REPORT ================= */
    if (!Object.keys(tableOrders).length) {
      tableReport.innerHTML = `<tr><td colspan="2">No data</td></tr>`;
    } else {
      let tableHTML = "";
      Object.entries(tableOrders).forEach(([table, count]) => {
        tableHTML += `
          <tr>
            <td>${table}</td>
            <td>${count}</td>
          </tr>
        `;
      });
      tableReport.innerHTML = tableHTML;
    }

  } catch (err) {
    console.error("❌ Report load error:", err);
  }
};

/* ================= CLEAR FILTERS ================= */
window.clearFilters = function () {
  monthEl.value = "";
  yearEl.value = "";
  loadReports();
};

/* ================= PDF EXPORT ================= */
window.exportPDF = function () {
  const area = document.getElementById("reportArea");

  html2pdf().set({
    margin: 0.5,
    filename: `SLAW_Report_${new Date().toISOString().slice(0,10)}.pdf`,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: "in", format: "a4", orientation: "portrait" }
  }).from(area).save();
};

/* ================= INIT ================= */
loadReports();
