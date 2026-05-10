
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";

import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-storage.js";


  const firebaseConfig = {
    apiKey: "AIzaSyD_Oz5ePMwOWvj-tmzs_0Jd0lTzP4mNxWQ",
    authDomain: "printer-b9fd6.firebaseapp.com",
    databaseURL: "https://printer-b9fd6-default-rtdb.firebaseio.com",
    projectId: "printer-b9fd6",
    storageBucket: "printer-b9fd6.firebasestorage.app",
    messagingSenderId: "184790063493",
    appId: "1:184790063493:web:8582fd953e6fe504ed4cec"
  };

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

const form = document.getElementById('orderForm');
const statusDiv = document.getElementById('status');
const btn = document.getElementById('submitBtn');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    btn.disabled = true;
    statusDiv.style.display = 'block';
    statusDiv.style.background = '#e2e8f0';
    statusDiv.style.color = '#1e293b';
    statusDiv.innerText = "Processing order... Please wait.";

    try {
        const printFile = document.getElementById('printFile').files[0];
        const payFile = document.getElementById('payFile').files[0];

        // 1. Upload Print File
        const printRef = ref(storage, `documents/${Date.now()}_${printFile.name}`);
        const printSnap = await uploadBytes(printRef, printFile);
        const printUrl = await getDownloadURL(printSnap.ref);

        // 2. Upload Payment Screenshot
        const payRef = ref(storage, `payments/${Date.now()}_${payFile.name}`);
        const paySnap = await uploadBytes(payRef, payFile);
        const payUrl = await getDownloadURL(paySnap.ref);

        // 3. Save Data to Firestore
        await addDoc(collection(db, "orders"), {

            registrationNumber: document.getElementById('regNo').value,
            phone: document.getElementById('phone').value,
            serviceType: document.getElementById('service').value,
            printFileUrl: printUrl,
            paymentScreenshotUrl: payUrl,
            status: "Pending",
            createdAt: new Date()

            
        });

        statusDiv.style.background = '#dcfce7';
        statusDiv.style.color = '#166534';
        statusDiv.innerText = "✅ Order submitted successfully!";
        form.reset();

    } catch (error) {
        console.error(error);
        statusDiv.style.background = '#fee2e2';
        statusDiv.style.color = '#991b1b';
        statusDiv.innerText = "❌ Error: " + error.message;
    } finally {
        btn.disabled = false;
    }
});
