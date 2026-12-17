const currency = document.getElementById("currency");
const button = document.querySelector("button");

let transactions = JSON.parse(
    localStorage.getItem("transactions") || "[]"
);

currency.value = localStorage.getItem("currency") || "MYR";

const form = document.createElement("form");

form.innerHTML = `
    <h2>Add Transaction</h2>

    <label>Transaction Type</label><br>
    <select id="type">
        <option value="expense">💸 Expense</option>
        <option value="income">💰 Income</option>
    </select><br><br>

    <label>Amount (<span id="symbol"></span>)</label><br>
    <input id="amount" type="number"
        min="0.01" step="0.01" required>

    <section id="quickAmounts"></section><br>

    <label>Category</label><br>
    <select id="category">
        <option>🍔 Food</option>
        <option>🚌 Transport</option>
        <option>🛒 Shopping</option>
        <option>📚 Education</option>
        <option>🏠 Bills</option>
        <option>💰 Salary</option>
        <option>📦 Other</option>
    </select><br><br>

    <label>Description (Optional)</label><br>
    <input id="description"><br><br>

    <label>Date</label><br>
    <input id="date" type="date" required><br><br>

    <button type="submit">Save Transaction</button>
`;

form.style.display = "none";
form.style.background = "white";
form.style.padding = "20px";
form.style.marginTop = "15px";
form.style.borderRadius = "10px";

button.after(form);

const history = document.createElement("section");
form.after(history);

function getSymbol() {
    return currency.value === "BDT" ? "৳" : "RM";
}

function updateQuickAmounts() {
    const quick = document.getElementById("quickAmounts");
    quick.replaceChildren();

    const values = currency.value === "BDT"
        ? [10, 20, 50, 100, 500]
        : [1, 5, 10, 20, 50];

    document.getElementById("symbol").textContent = getSymbol();

    values.forEach(value => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = getSymbol() + " " + value;
        btn.style.margin = "5px";

        btn.onclick = () => {
            document.getElementById("amount").value = value;
        };

        quick.appendChild(btn);
    });
}

button.addEventListener("click", () => {
    form.style.display =
        form.style.display === "none" ? "block" : "none";

    const today = new Date();

    document.getElementById("date").value =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");
});

form.addEventListener("submit", event => {
    event.preventDefault();

    const transaction = {
        currency: currency.value,
        type: document.getElementById("type").value,
        amount: Number(document.getElementById("amount").value),
        category: document.getElementById("category").value,
        description: document.getElementById("description").value,
        date: document.getElementById("date").value
    };

    transactions.push(transaction);

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

    updateDashboard();

    form.reset();
    form.style.display = "none";
});

function updateDashboard() {
    let income = 0;
    let expenses = 0;

    const symbol = getSymbol();

    history.replaceChildren();

    const selected = transactions.filter(
        item => item.currency === currency.value
    );

    selected.forEach(item => {
        if (item.type === "income") {
            income += item.amount;
        } else {
            expenses += item.amount;
        }
    });

    selected.slice().reverse().forEach(item => {
        const row = document.createElement("div");

        row.textContent =
            item.category + " | " +
            (item.type === "income" ? "+" : "-") +
            symbol + " " + item.amount.toFixed(2) +
            " | " + item.date +
            " | " + item.description;

        history.appendChild(row);
    });

    const cards = document.querySelectorAll("body > div > p");

    cards[0].textContent =
        symbol + " " + (income - expenses).toFixed(2);

    cards[1].textContent =
        symbol + " " + income.toFixed(2);

    cards[2].textContent =
        symbol + " " + expenses.toFixed(2);
}

currency.addEventListener("change", () => {
    localStorage.setItem("currency", currency.value);

    document.getElementById("amount").value = "";

    updateQuickAmounts();
    updateDashboard();
});

updateQuickAmounts();
updateDashboard();
let editingItem = null;

const saveButton = form.querySelector('button[type="submit"]');
const originalUpdate = updateDashboard;

function resetEditing() {
    editingItem = null;
    saveButton.textContent = "Save Transaction";
}

form.addEventListener("submit", event => {
    if (editingItem === null) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    editingItem.amount = Number(
        document.getElementById("amount").value
    );
    editingItem.type = document.getElementById("type").value;
    editingItem.category = document.getElementById("category").value;
    editingItem.description = document.getElementById("description").value;
    editingItem.date = document.getElementById("date").value;

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

    resetEditing();
    form.reset();
    form.style.display = "none";

    updateDashboard();
}, true);

currency.addEventListener("change", () => {
    resetEditing();
    form.reset();
    form.style.display = "none";
});

button.addEventListener("click", () => {
    resetEditing();
});

updateDashboard = function () {
    originalUpdate();

    const selected = transactions.filter(
        item => item.currency === currency.value
    ).reverse();

    Array.from(history.children).forEach((row, index) => {
        const item = selected[index];

        const editButton = document.createElement("button");
        editButton.textContent = "✏️ Edit";
        editButton.style.background = "#2980b9";
        editButton.style.margin = "10px 5px";

        editButton.onclick = () => {
            editingItem = item;

            document.getElementById("amount").value = item.amount;
            document.getElementById("type").value = item.type;
            document.getElementById("category").value = item.category;
            document.getElementById("description").value = item.description;
            document.getElementById("date").value = item.date;

            saveButton.textContent = "Update Transaction";
            form.style.display = "block";

            form.scrollIntoView({ behavior: "smooth" });
        };

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "🗑️ Delete";
        deleteButton.style.background = "#e74c3c";
        deleteButton.style.margin = "10px 5px";

        deleteButton.onclick = () => {
           const deleteMessages = {
    en: "Are you sure you want to delete this transaction?",
    bn: "আপনি কি নিশ্চিত যে এই হিসাবটি মুছে ফেলতে চান?",
    ms: "Adakah anda pasti mahu memadam transaksi ini?"
};

if (!confirm(deleteMessages[language.value])) return;

            if (editingItem === item) {
                resetEditing();
                form.reset();
                form.style.display = "none";
            }

            transactions = transactions.filter(
                transaction => transaction !== item
            );

            localStorage.setItem(
                "transactions",
                JSON.stringify(transactions)
            );

            updateDashboard();
        };

        row.append(editButton, deleteButton);
    });
};

updateDashboard();
const language = document.getElementById("language");

const translations = {
    en: [
        "Expense Tracker",
        "Manage your personal finances",
        "Choose Currency:",
        "Choose Language:",
        "Total Balance",
        "Total Income",
        "Total Expenses",
        "Recent Transactions",
        "Add Transaction"
    ],

    bn: [
        "আয়-ব্যয়ের হিসাব",
        "সহজেই নিজের টাকার হিসাব রাখুন",
        "মুদ্রা নির্বাচন করুন:",
        "ভাষা নির্বাচন করুন:",
        "মোট ব্যালেন্স",
        "মোট আয়",
        "মোট খরচ",
        "সাম্প্রতিক লেনদেন",
        "হিসাব যোগ করুন"
    ],

    ms: [
        "Penjejak Perbelanjaan",
        "Urus kewangan peribadi anda",
        "Pilih Mata Wang:",
        "Pilih Bahasa:",
        "Jumlah Baki",
        "Jumlah Pendapatan",
        "Jumlah Perbelanjaan",
        "Transaksi Terkini",
        "Tambah Transaksi"
    ]
};

function changeLanguage() {
    const t = translations[language.value];

    document.documentElement.lang = language.value;

    document.querySelector("h1").textContent = t[0];
    document.querySelector("body > p").textContent = t[1];

    document.querySelector('label[for="currency"]').textContent = t[2];
    document.querySelector('label[for="language"]').textContent = t[3];

    const headings = document.querySelectorAll("body > div > h2");

    headings[0].textContent = t[4];
    headings[1].textContent = t[5];
    headings[2].textContent = t[6];

    document.querySelector("body > h2").textContent = t[7];

    button.textContent = t[8];

    localStorage.setItem("language", language.value);
}

language.value = localStorage.getItem("language") || "en";

language.addEventListener("change", changeLanguage);

changeLanguage();
const formTranslations = {
    en: [
        "Add Transaction",
        "Transaction Type",
        "💸 Expense",
        "💰 Income",
        "Amount",
        "Category",
        "🍔 Food",
        "🚌 Transport",
        "🛒 Shopping",
        "📚 Education",
        "🏠 Bills",
        "💰 Salary",
        "📦 Other",
        "Description (Optional)",
        "Date",
        "Save Transaction",
        "Update Transaction",
        "✏️ Edit",
        "🗑️ Delete"
    ],

    bn: [
        "হিসাব যোগ করুন",
        "লেনদেনের ধরন",
        "💸 খরচ",
        "💰 আয়",
        "টাকার পরিমাণ",
        "খরচ বা আয়ের বিভাগ",
        "🍔 খাবার",
        "🚌 যাতায়াত",
        "🛒 কেনাকাটা",
        "📚 শিক্ষা",
        "🏠 বিল",
        "💰 বেতন",
        "📦 অন্যান্য",
        "বিবরণ (ঐচ্ছিক)",
        "তারিখ",
        "হিসাব সংরক্ষণ করুন",
        "হিসাব আপডেট করুন",
        "✏️ সংশোধন",
        "🗑️ মুছুন"
    ],

    ms: [
        "Tambah Transaksi",
        "Jenis Transaksi",
        "💸 Perbelanjaan",
        "💰 Pendapatan",
        "Amaun",
        "Kategori",
        "🍔 Makanan",
        "🚌 Pengangkutan",
        "🛒 Membeli-belah",
        "📚 Pendidikan",
        "🏠 Bil",
        "💰 Gaji",
        "📦 Lain-lain",
        "Keterangan (Pilihan)",
        "Tarikh",
        "Simpan Transaksi",
        "Kemas Kini Transaksi",
        "✏️ Edit",
        "🗑️ Padam"
    ]
};

function translateForm() {
    const t = formTranslations[language.value];
    const labels = form.querySelectorAll("label");

    form.querySelector("h2").textContent = t[0];

    labels[0].textContent = t[1];

    const types = document.getElementById("type").options;

    types[0].textContent = t[2];
    types[1].textContent = t[3];

    labels[1].firstChild.textContent = t[4] + " (";

    labels[2].textContent = t[5];

    const categories = document.getElementById("category").options;

    Array.from(categories).forEach((option, index) => {
        option.value = formTranslations.en[index + 6];
        option.textContent = t[index + 6];
    });

    labels[3].textContent = t[13];
    labels[4].textContent = t[14];

    saveButton.textContent =
        editingItem === null ? t[15] : t[16];
}

const previousDashboard = updateDashboard;

updateDashboard = function () {
    previousDashboard();

    const t = formTranslations[language.value];

    Array.from(history.children).forEach(row => {
        const buttons = row.querySelectorAll("button");
        const text = row.firstChild;

        if (text && text.nodeType === 3) {
            const parts = text.textContent.split(" | ");
            const index = formTranslations.en.indexOf(parts[0]);

            if (index >= 6 && index <= 12) {
                parts[0] = t[index];
                text.textContent = parts.join(" | ");
            }
        }

        buttons[0].textContent = t[17];
        buttons[1].textContent = t[18];

        buttons[0].addEventListener("click", translateForm);
    });

    translateForm();
};

language.addEventListener("change", () => {
    updateDashboard();
});

button.addEventListener("click", translateForm);

updateDashboard();
// Register Service Worker
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js")
            .then(() => {
                console.log("Service Worker registered");
            })
            .catch(error => {
                console.log("Registration failed:", error);
            });
    });
}