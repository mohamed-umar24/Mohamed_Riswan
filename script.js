// Data Structure
let inventory = {
    broiler: { name: "பிராய்லர்", arrival: 0, price: 0, sold: 0 },
    nattu: { name: "நாட்டுக்கோழி", arrival: 0, price: 0, sold: 0 },
    egg: { name: "முட்டை", arrival: 0, price: 0, sold: 0 },
    kadai: { name: "காடை", arrival: 0, price: 0, sold: 0 }
};

let salesHistory = [];

// Setup Arrival and Price
function setupItem() {
    let item = document.getElementById("setup-item").value;
    let qty = parseFloat(document.getElementById("setup-qty").value) || 0;
    let price = parseFloat(document.getElementById("setup-price").value) || 0;

    inventory[item].arrival += qty;
    if(price > 0) inventory[item].price = price;

    document.getElementById("setup-qty").value = '';
    alert(inventory[item].name + " விலை மற்றும் லோடு அப்டேட் செய்யப்பட்டது!");
    updateDashboard();
}

// Add a Sale
function addSale() {
    let item = document.getElementById("sale-item").value;
    let qty = parseFloat(document.getElementById("sale-qty").value);

    if (!qty || qty <= 0) {
        alert("சரியான அளவை உள்ளிடவும்!");
        return;
    }

    if(inventory[item].price === 0) {
        alert("முதலில் இன்றைய விலையை செட் செய்யவும்!");
        return;
    }

    let amount = qty * inventory[item].price;
    let saleId = Date.now();

    // Update Inventory
    inventory[item].sold += qty;

    // Add to History
    salesHistory.push({ id: saleId, itemKey: item, itemName: inventory[item].name, qty: qty, amount: amount });

    document.getElementById("sale-qty").value = '';
    updateSalesUI();
    updateDashboard();
}

// Delete a Sale
function deleteSale(id) {
    let saleIndex = salesHistory.findIndex(s => s.id === id);
    if(saleIndex > -1) {
        let sale = salesHistory[saleIndex];
        inventory[sale.itemKey].sold -= sale.qty; // Reverse the stock
        salesHistory.splice(saleIndex, 1); // Remove from history
        updateSalesUI();
        updateDashboard();
    }
}

// Update UI List
function updateSalesUI() {
    let list = document.getElementById("sales-record");
    list.innerHTML = "";
    
    if(salesHistory.length === 0) {
        list.innerHTML = "<p style='color:#888; text-align:center;'>இன்னும் வியாபாரம் தொடங்கவில்லை.</p>";
        return;
    }

    salesHistory.slice().reverse().forEach(sale => {
        let li = document.createElement("li");
        li.className = "sales-item";
        li.innerHTML = `
            <div>
                <strong>${sale.itemName}</strong> - ${sale.qty} Kg/No <br>
                <small style="color:var(--success)">₹${sale.amount}</small>
            </div>
            <button class="btn btn-danger" onclick="deleteSale(${sale.id})">Delete 🗑️</button>
        `;
        list.appendChild(li);
    });
}

// Update Dashboard Data
function updateDashboard() {
    let totalArrival = 0, totalSold = 0, totalIncome = 0;

    for(let key in inventory) {
        totalArrival += inventory[key].arrival;
        totalSold += inventory[key].sold;
        totalIncome += (inventory[key].sold * inventory[key].price);
    }

    let totalRemain = totalArrival - totalSold;

    document.getElementById("dash-arrival").innerText = totalArrival;
    document.getElementById("dash-sold").innerText = totalSold;
    document.getElementById("dash-remain").innerText = totalRemain;
    document.getElementById("dash-income").innerText = totalIncome; // Removed ₹ symbol here for easier calculation, added in HTML
}

// Download Report as CSV
function downloadReport() {
    if(salesHistory.length === 0) {
        alert("டவுன்லோட் செய்ய டேட்டா இல்லை!");
        return;
    }

    let csvContent = "பொருள்,அளவு (Kg/No),தொகை (Rs)\n";
    salesHistory.forEach(row => {
        csvContent += `${row.itemName},${row.qty},${row.amount}\n`;
    });

    csvContent += `\nமொத்த வருமானம்,,Rs ${document.getElementById("dash-income").innerText}`;

    let blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    let link = document.createElement("a");
    let url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "Rizwan_Chicken_Shop_Report.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Share Report on WhatsApp (New Feature!)
function shareOnWhatsApp() {
    if(salesHistory.length === 0) {
        alert("ஷேர் செய்ய டேட்டா இல்லை!");
        return;
    }

    let reportText = "*முகமது ரிஷ்வான் சிக்கன் ஷாப் - இன்றைய ரிப்போர்ட்*\n\n";
    salesHistory.forEach(row => {
        reportText += `🔸 ${row.itemName} : ${row.qty} -> ₹${row.amount}\n`;
    });
    
    reportText += `\n*மொத்த வருமானம்: ₹${document.getElementById("dash-income").innerText}*`;

    let whatsappUrl = `https://wa.me/?text=${encodeURIComponent(reportText)}`;
    window.open(whatsappUrl, '_blank');
}

// Initial Call
updateSalesUI();