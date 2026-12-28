const seed = [
    {
        id: 1,
        name: "Wireless Headphones",
        category: "Accessories",
        price: 899,
        condition: "Good",
        description: "Bluetooth headphones, tested and working.",
        emoji: "🎧"
    },
    {
        id: 2,
        name: "Refurbished Laptop",
        category: "Laptops",
        price: 18999,
        condition: "Refurbished",
        description: "Everyday laptop, refurbished and ready to use.",
        emoji: "💻"
    },
    {
        id: 3,
        name: "Android Smartphone",
        category: "Phones",
        price: 6499,
        condition: "Good",
        description: "Pre-owned smartphone with charger.",
        emoji: "📱"
    },
    {
        id: 4,
        name: "Arduino Starter Kit",
        category: "Components",
        price: 1299,
        condition: "Like new",
        description: "Electronics learning and prototyping kit.",
        emoji: "🔌"
    },
    {
        id: 5,
        name: "Bluetooth Speaker",
        category: "Accessories",
        price: 749,
        condition: "Good",
        description: "Portable speaker with clear sound.",
        emoji: "🔊"
    },
    {
        id: 6,
        name: "Mechanical Keyboard",
        category: "Accessories",
        price: 1599,
        condition: "Like new",
        description: "USB keyboard, all keys working.",
        emoji: "⌨️"
    }
];

const getProducts = () => {
    try {
        return [
            ...seed,
            ...JSON.parse(
                localStorage.getItem("electroloopListings") || "[]"
            )
        ];
    } catch {
        return seed;
    }
};

function card(p) {
    return `
        <article class="card">
            <div class="product-art">
                ${p.emoji || "🔧"}
            </div>

            <div class="card-body">
                <span class="pill">
                    ${p.category} · ${p.condition || "Used"}
                </span>

                <h3>${escapeHtml(p.name)}</h3>

                <div class="desc">
                    ${escapeHtml(p.description || "Electronics listing")}
                </div>

                <div class="price-row">
                    <span class="price">
                        ₹${Number(p.price).toLocaleString("en-IN")}
                    </span>

                    <button class="outline"
                        onclick="contactSeller('${String(
                            p.contact || "Seller contact available after sign in"
                        ).replace(/'/g, "")}')">
                        Enquire
                    </button>
                </div>
            </div>
        </article>
    `;
}

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));
}

function render() {
    const products = getProducts();

    document.getElementById("homeProducts").innerHTML =
        products.slice(0, 3).map(card).join("");

    let q = (
        document.getElementById("search")?.value || ""
    ).toLowerCase();

    let cat =
        document.getElementById("category")?.value || "All";

    let sort =
        document.getElementById("sort")?.value || "default";

    let shown = products.filter(p =>
        (cat === "All" || p.category === cat) &&
        (p.name + " " + p.description).toLowerCase().includes(q)
    );

    if (sort === "low") {
        shown.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
        shown.sort((a, b) => b.price - a.price);
    }

    document.getElementById("marketProducts").innerHTML =
        shown.length
            ? shown.map(card).join("")
            : '<div class="empty">No matching listings found. Try another search.</div>';
}

function showPage(page) {
    ["home", "market", "sell", "repair"].forEach(p => {
        document.getElementById(p + "Page")
            .classList.toggle("hidden", p !== page);
    });

    document.querySelectorAll("nav button").forEach(b => {
        b.classList.toggle(
            "active",
            b.dataset.page === page
        );
    });

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

    render();
}

document.querySelectorAll("nav button").forEach(b => {
    b.addEventListener("click", () => {
        showPage(b.dataset.page);
    });
});

document.getElementById("search").addEventListener("input", render);

document.getElementById("category").addEventListener("change", render);

document.getElementById("sort").addEventListener("change", render);

function toast(msg) {
    let t = document.getElementById("toast");

    t.textContent = msg;
    t.classList.remove("hidden");

    setTimeout(() => {
        t.classList.add("hidden");
    }, 3000);
}

function contactSeller(contact) {
    toast("Seller contact: " + contact);
}

document.getElementById("sellForm").addEventListener("submit", e => {
    e.preventDefault();

    let d = Object.fromEntries(new FormData(e.target));

    let listings = JSON.parse(
        localStorage.getItem("electroloopListings") || "[]"
    );

    listings.unshift({
        ...d,
        id: Date.now(),
        price: Number(d.price),
        emoji: ({
            Phones: "📱",
            Laptops: "💻",
            Accessories: "🎧",
            Components: "🔧"
        })[d.category]
    });

    localStorage.setItem(
        "electroloopListings",
        JSON.stringify(listings)
    );

    e.target.reset();

    toast("Your listing has been added to this browser!");

    showPage("market");
});

document.getElementById("repairForm").addEventListener("submit", e => {
    e.preventDefault();

    let req = Object.fromEntries(new FormData(e.target));

    let all = JSON.parse(
        localStorage.getItem("electroloopRepairRequests") || "[]"
    );

    all.push({
        ...req,
        createdAt: new Date().toISOString()
    });

    localStorage.setItem(
        "electroloopRepairRequests",
        JSON.stringify(all)
    );

    e.target.reset();

    toast("Repair request saved in this browser demo.");
});

document.getElementById("loginBtn").onclick = () => {
    document.getElementById("loginModal")
        .classList.remove("hidden");
};

function closeLogin() {
    document.getElementById("loginModal")
        .classList.add("hidden");
}

render();
