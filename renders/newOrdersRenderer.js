// newOrdersRenderer.js

import { db } from "../firebase/firebase-config.js";
import {
  collection,
  onSnapshot,
  doc,
  addDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js";

/* ================= DOM ================= */
const ordersContainer = document.getElementById("ordersContainer");
const searchInput = document.getElementById("searchInput");
const totalTablesEl = document.getElementById("totalTables");
const totalQtyEl = document.getElementById("totalQty");
const totalAmountEl = document.getElementById("totalAmount");

/* ================= STATE ================= */
let allOrders = [];
console.log("✅ newOrdersRenderer loaded");

/* ================= DATE / TIME HELPERS ================= */
const formatTime = (ts) =>
  ts
    ? ts.toDate().toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit"
      })
    : "--:--";

const formatDate = (ts) =>
  ts ? ts.toDate().toLocaleDateString("en-GB") : "--/--/----";

/* ================= PRINT RECEIPT ================= */
function printReceipt(tableNumber, data) {
  const time = formatTime(data.createdAt);
  const date = formatDate(data.createdAt);

  let itemsHTML = "";
  data.cart.forEach((item) => {
    itemsHTML += `
      <tr>
        <td>${item.name}</td>
        <td>${item.qty}</td>
        <td>AED ${item.price}</td>
        <td>AED ${item.qty * item.price}</td>
      </tr>
    `;
  });

  const win = window.open("", "", "width=400");
  win.document.write(`
    <html>
      <head>
        <title>Receipt</title>
        <style>
          body { font-family: monospace; padding: 10px; }
          h2, h3 { text-align: center; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th, td { border-bottom: 1px dashed #000; padding: 4px; font-size: 12px; }
          .center { text-align: center; }
        </style>
      </head>
      <body onload="window.print(); window.close();">
        <h2>SLAW RESTAURANT</h2>
        <p class="center">Table: ${tableNumber}</p>
        <p class="center">Date: ${date} | Time: ${time}</p>

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>${itemsHTML}</tbody>
        </table>

        <h3>Total: AED ${data.total}</h3>
        <p class="center">Thank you 🙏</p>
      </body>
    </html>
  `);
  win.document.close();
}

/* ================= MOVE ORDER ================= */
async function moveOrder(docId, tableNumber, data) {
  try {
    const safeTotal =
      data.total ??
      data.cart.reduce((s, i) => s + i.qty * i.price, 0);

    await addDoc(collection(db, "completedOrders"), {
      ...data,
      tableNumber,
      total: safeTotal,
      movedAt: new Date().toISOString()
    });

    await deleteDoc(doc(db, "tableOrders", docId));

    Swal.fire({
      title: "Completed!",
      text: `Table ${tableNumber} order completed`,
      icon: "success",
      timer: 1500,
      showConfirmButton: false
    });
  } catch (err) {
    console.error(err);
    Swal.fire("Error", "Failed to complete order", "error");
  }
}

/* ================= DELETE ORDER ================= */
async function deleteOrder(docId, tableNumber) {
  Swal.fire({
    title: `Delete Table ${tableNumber}?`,
    text: "This order will be permanently deleted",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    confirmButtonText: "Yes, delete"
  }).then(async (result) => {
    if (result.isConfirmed) {
      await deleteDoc(doc(db, "tableOrders", docId));
      Swal.fire("Deleted!", "Order removed", "success");
    }
  });
}

/* ================= SUMMARY ================= */
function updateSummary(orderDataList) {
  let totalQty = 0;
  let totalAmount = 0;

  orderDataList.forEach((data) => {
    totalAmount += data.total || 0;
    data.cart?.forEach((item) => {
      totalQty += item.qty || 0;
    });
  });

  totalTablesEl.textContent = orderDataList.length;
  totalQtyEl.textContent = totalQty;
  totalAmountEl.textContent = `AED ${totalAmount}`;
}

/* ================= RENDER ================= */
function renderOrders(orders) {
  ordersContainer.innerHTML = "";

  if (!orders.length) {
    ordersContainer.innerHTML = `<p class="empty">No orders found</p>`;
    updateSummary([]);
    return;
  }

  orders.forEach(({ docId, tableNumber, data }) => {
    const card = document.createElement("div");
    card.className = "order-card";

    card.innerHTML = `
      <div class="order-header">
        <div>
          <div class="table-no">🍽 Table ${tableNumber}</div>
          <div class="order-time">
            🕒 ${formatTime(data.createdAt)} | 📅 ${formatDate(data.createdAt)}
          </div>
        </div>
        <span class="status">${data.status || "pending"}</span>
      </div>

      <div class="items">
        ${data.cart
          .map(
            (item) => `
          <div class="item">
            <span>${item.name}</span>
            <span>${item.qty} × AED ${item.price}</span>
          </div>
        `
          )
          .join("")}
      </div>

      <div class="order-footer">
        <strong>Total: AED ${data.total}</strong>
        <div class="actions">
          <button class="action-btn print-btn">🧾</button>
          <button class="action-btn complete-btn">✔</button>
          <button class="action-btn delete-btn">❌</button>
        </div>
      </div>
    `;

    card.querySelector(".print-btn").onclick = () =>
      printReceipt(tableNumber, data);

    card.querySelector(".complete-btn").onclick = () =>
      moveOrder(docId, tableNumber, data);

    card.querySelector(".delete-btn").onclick = () =>
      deleteOrder(docId, tableNumber);

    ordersContainer.appendChild(card);
  });

  updateSummary(orders.map((o) => o.data));
}

/* ================= SEARCH ================= */
searchInput?.addEventListener("input", () => {
  const q = searchInput.value.toLowerCase();
  renderOrders(
    allOrders.filter(
      (o) =>
        o.tableNumber.toLowerCase().includes(q) ||
        o.data.cart?.some((i) =>
          i.name?.toLowerCase().includes(q)
        )
    )
  );
});

/* ================= REALTIME ================= */
onSnapshot(collection(db, "tableOrders"), (snapshot) => {
  allOrders = [];
  snapshot.forEach((docSnap) => {
    allOrders.push({
      docId: docSnap.id,
      tableNumber: docSnap.data().tableNumber,
      data: docSnap.data()
    });
  });
  renderOrders(allOrders);
});


