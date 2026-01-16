import { db } from '../firebase/firebase-config.js';
import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc, getDoc } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-firestore.js";

// Freeimage API key
const API_KEY = "6d207e02198a847aa98d0a2a901485a5";

// DOM Elements
const dishName = document.getElementById("dishName");
const dishCategory = document.getElementById("dishCategory");
const dishPrice = document.getElementById("dishPrice");
const dishDescription = document.getElementById("dishDescription");
const dishImage = document.getElementById("dishImage");
const dishAvailable = document.getElementById("dishAvailable");
const menuTableBody = document.getElementById("menuTableBody");

// Modal Elements
const modal = document.getElementById("submitModal");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

window.addEventListener('DOMContentLoaded', loadMenu);

// Modal
function showModal() { modal.style.display="flex"; progressBar.style.width="0%"; progressText.innerText="0%"; }
function hideModal() { modal.style.display="none"; }

// Progress simulation
function simulateProgress() {
  return new Promise(resolve=>{
    let progress=0;
    const interval = setInterval(()=>{
      if(progress<90){ progress+=Math.floor(Math.random()*10)+5; if(progress>90) progress=90; progressBar.style.width=progress+"%"; progressText.innerText=progress+"%"; }
      else { clearInterval(interval); resolve(); }
    },200);
  });
}

// Upload image to Freeimage.host
async function uploadImageToFreeimage(file){
  if(!file) return "";
  const formData = new FormData();
  formData.append("key", API_KEY);
  formData.append("action","upload");
  formData.append("source",file);
  formData.append("format","json");
  try{
    const res = await fetch("https://freeimage.host/api/1/upload",{method:"POST",body:formData});
    const data = await res.json();
    if(data.status_code===200 && data.image?.display_url) return data.image.display_url;
    Swal.fire({
  icon: "error",
  title: "Oops...",
  text: "Image Upload Failed!",
});
    return "";
  }catch(err){ console.error(err);
    Swal.fire({
  icon: "error",
  title: "Oops...",
  text: "Image Upload Failed!",
});
    return ""; }
}

// Add Dish
window.addDish = async function(){
  if(!dishName.value || !dishCategory.value || !dishPrice.value){ Swal.fire("Fill Dish Name, Category, Price"); return; }
  showModal();
  let imageUrl="";
  if(dishImage.files.length>0) imageUrl = await uploadImageToFreeimage(dishImage.files[0]);
  await simulateProgress();
  try{
    await addDoc(collection(db,"menu"),{
      name: dishName.value,
      category: dishCategory.value,
      price: parseFloat(dishPrice.value),
      description: dishDescription.value,
      image: imageUrl,
      available: dishAvailable.value==="true"
    });
    progressBar.style.width="100%"; progressText.innerText="100%";
    setTimeout(()=>{ hideModal(); clearForm(); loadMenu();
      Swal.fire({
        title: "Good job!",
        text: "Dish added successfully!",
        icon: "success"
      }); },500);
  }catch(err){ console.error(err); progressBar.style.background="red"; progressText.innerText="Failed!"; setTimeout(hideModal,1000);
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Failed to add dish!",
    }); }
}

// Load Menu
async function loadMenu() {
  menuTableBody.innerHTML = `
    <tr id="loaderRow">
      <td colspan="6" style="text-align:center; padding:20px;">
        <div class="spinner"></div>
        <div>Loading...</div>
      </td>
    </tr>
  `; // spinner row show karo

  try {
    const snapshot = await getDocs(collection(db, "menu"));
    menuTableBody.innerHTML = ""; // purana loader remove
    snapshot.forEach(docSnap => {
      const data = docSnap.data();
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>
          <img src="${data.image}" alt="images" width="100" height="100" style="border-radius: 50%; object-fit: cover;"/>
        </td>
        <td>${data.name}</td>
        <td>${data.category}</td>
        <td>AED. ${data.price}</td>
        <td>${data.available ? "Yes" : "No"}</td>
        <td>
          <button class="action-btn edit-btn" onclick="editDish('${docSnap.id}')">Edit</button>
          <button class="action-btn delete-btn" onclick="deleteDish('${docSnap.id}')">Delete</button>
        </td>
      `;
      menuTableBody.appendChild(tr);
    });
  } catch (err) {
    console.error(err);
    Swal.fire({
      icon: "error",
      title: "Oops...",
      text: "Failed to load menu!",
    });
    menuTableBody.innerHTML = ""; // error ke case me loader remove
  }
}


// Delete Dish
window.deleteDish = async function (id) {
  const result = await Swal.fire({
    title: "Are you sure?",
    text: "This dish will be permanently deleted!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "Cancel",
  });

  // ✅ User ne confirm kiya
  if (result.isConfirmed) {
    try {
      await deleteDoc(doc(db, "menu", id));

      Swal.fire({
        title: "Deleted!",
        text: "Dish deleted successfully.",
        icon: "success",
      });

      loadMenu();
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Failed to delete dish!",
      });
    }
  }
};


// Edit Dish
window.editDish = async function(id){
  try{
    const docRef = doc(db,"menu",id);
    const menuDoc = await getDoc(docRef);
    if(menuDoc.exists()){
      const data = menuDoc.data();
      dishName.value=data.name;
      dishCategory.value=data.category;
      dishPrice.value=data.price;
      dishDescription.value=data.description;
      dishAvailable.value=data.available?"true":"false";
      const addBtn = document.querySelector(".form-container button");
      addBtn.textContent="Update Dish";
      addBtn.onclick = async function(){
        showModal();
        let imageUrl=data.image;
        if(dishImage.files.length>0) imageUrl = await uploadImageToFreeimage(dishImage.files[0]);
        await simulateProgress();
        try{
          await updateDoc(docRef,{
            name:dishName.value,
            category:dishCategory.value,
            price:parseFloat(dishPrice.value),
            description:dishDescription.value,
            image:imageUrl,
            available:dishAvailable.value==="true"
          });
          progressBar.style.width="100%"; progressText.innerText="100%";
          setTimeout(()=>{
            hideModal(); addBtn.textContent="Add Dish"; addBtn.onclick=window.addDish;
            clearForm(); loadMenu(); 
            Swal.fire({
            title: "Good job!",
            text: "Dish updated successfully!",
            icon: "success"
          });
          },500);
        }catch(err){ console.error(err); progressBar.style.background="red"; progressText.innerText="Failed!"; setTimeout(hideModal,1000); 
          Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "Failed to update dish!",
        }); }
      }
    }
  }catch(err){ console.error(err); 
    Swal.fire({
    icon: "error",
    title: "Oops...",
    text: "Failed to update dish!",
  }); }
}

// Clear Form
function clearForm(){ dishName.value=""; dishCategory.value=""; dishPrice.value=""; dishDescription.value=""; dishImage.value=""; dishAvailable.value="true"; }

// Go Back
window.goBack = function(){ window.location.href="index.html"; }
