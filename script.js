const API = "http://127.0.0.1:5000";

/* 🔐 CHECK LOGIN (OPTIONAL SAFE GUARD) */
function checkAuth() {
    return fetch(API + "/user", {
        credentials: "include"
    })
    .then(res => {
        if (!res.ok) {
            window.location.href = "index.html";
        }
        return res.json();
    });
}

/* ➕ ADD EXPENSE */
function addExpense() {
    const payer = document.getElementById("payer").value.trim();
    const amount = document.getElementById("amount").value.trim();
    const participantsInput = document.getElementById("participants").value;

    if (!payer || !amount || !participantsInput) {
        showToast("⚠️ Fill all fields");
        return;
    }

    const participants = participantsInput.split(",").map(p => p.trim());

    fetch(API + "/add_expense", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({
            paid_by: payer,
            amount: amount,
            participants: participants
        })
    })
    .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
    })
    .then(data => {
        showToast("✅ Expense Added");
        clearInputs();
        getBalances();
    })
    .catch(() => {
        showToast("❌ Failed to add expense");
    });
}

/* 📊 GET BALANCES */
function getBalances() {
    fetch(API + "/balances", {
        credentials: "include"
    })
    .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
    })
    .then(data => {
        const container = document.getElementById("balances");
        container.innerHTML = "";

        if (Object.keys(data).length === 0) {
            container.innerHTML = "<p>No data yet</p>";
            return;
        }

        for (let user in data) {
            const value = data[user];

            const div = document.createElement("div");
            div.className = "balance-card";

            div.innerHTML = `
                <span>${user}</span>
                <span class="${value >= 0 ? 'positive' : 'negative'}">
                    ₹ ${value.toFixed(2)}
                </span>
            `;

            container.appendChild(div);
        }
    })
    .catch(() => {
        showToast("❌ Failed to fetch balances");
    });
}

/* 💰 SETTLE UP */
function settleUp() {
    fetch(API + "/settle", {
        credentials: "include"
    })
    .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
    })
    .then(data => {
        const container = document.getElementById("settlements");
        container.innerHTML = "";

        if (data.length === 0) {
            container.innerHTML = "<p>Nothing to settle 🎉</p>";
            return;
        }

        data.forEach(tx => {
            const div = document.createElement("div");
            div.className = "balance-card";

            div.innerHTML = `
                <span>${tx.from} ➝ ${tx.to}</span>
                <span class="positive">₹ ${tx.amount}</span>
            `;

            container.appendChild(div);
        });
    })
    .catch(() => {
        showToast("❌ Failed to settle");
    });
}

/* 🧹 CLEAR INPUTS */
function clearInputs() {
    document.getElementById("payer").value = "";
    document.getElementById("amount").value = "";
    document.getElementById("participants").value = "";
}

/* 🔔 TOAST NOTIFICATION */
function showToast(message) {
    const toast = document.createElement("div");
    toast.innerText = message;

    toast.style.position = "fixed";
    toast.style.bottom = "20px";
    toast.style.right = "20px";
    toast.style.background = "rgba(0,0,0,0.85)";
    toast.style.color = "white";
    toast.style.padding = "12px 20px";
    toast.style.borderRadius = "10px";
    toast.style.fontSize = "14px";
    toast.style.zIndex = "1000";
    toast.style.opacity = "0";
    toast.style.transform = "translateY(20px)";
    toast.style.transition = "all 0.4s ease";

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "1";
        toast.style.transform = "translateY(0)";
    }, 100);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(20px)";
    }, 2000);

    setTimeout(() => {
        toast.remove();
    }, 2500);
}

/* ⌨️ ENTER KEY SUPPORT */
document.addEventListener("keypress", function(e) {
    if (e.key === "Enter") {
        addExpense();
    }
});

/* 🚀 AUTO LOAD BALANCES ON PAGE LOAD */
window.onload = function() {
    getBalances();
};