
let cart = [];
let currentProduct = null;
let detailQty = 1;
let checkoutReturn = "cart";

const WHATSAPP_NUMBER = "923026352626";

// Image URL: port automatically adjust
function imageUrl(file) {
    return new URL("/" + file.replace(/^\//, ""), window.location.origin).href;
}

// Hide all popup pages
function hideAllPages() {
    document.getElementById("productView").style.display = "none";
    document.getElementById("cartView").style.display = "none";
    document.getElementById("checkoutView").style.display = "none";
    document.getElementById("thankView").style.display = "none";
}

// Open product
function openProduct(image, name, price, oldPrice) {
    currentProduct = { image, name, price, oldPrice };
    detailQty = 1;

    hideAllPages();

    document.getElementById("detailImage").src = imageUrl(image);
    document.getElementById("detailName").textContent = name;
    document.getElementById("detailPrice").textContent = "Rs " + price;
    document.getElementById("detailQty").textContent = detailQty;

    document.getElementById("productView").style.display = "block";
    document.body.style.overflow = "hidden";
}

// Close product
function closeProduct() {
    document.getElementById("productView").style.display = "none";
    document.body.style.overflow = "auto";
}

// Product quantity
function changeDetailQty(change) {
    detailQty = Math.max(1, Math.min(100, detailQty + change));
    document.getElementById("detailQty").textContent = detailQty;
}

// Add product to cart
function addCurrentToCart() {
    if (!currentProduct) {
        alert("Please select a bedsheet.");
        return;
    }

    let existing = cart.find(item => item.image === currentProduct.image);

    if (existing) {
        existing.quantity = Math.min(100, existing.quantity + detailQty);
    } else {
        cart.push({
            ...currentProduct,
            quantity: detailQty
        });
    }

    updateCart();

    // IMPORTANT: Add to Cart now opens the cart page
    openCart();
}

// Update cart display
function updateCart() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById("cartCount").textContent = count;

    const box = document.getElementById("cartItems");
    box.innerHTML = "";

    if (cart.length === 0) {
        box.textContent = "Your cart is empty. Please select a bedsheet.";
        document.getElementById("cartTotal").textContent = "0";
        return;
    }

    cart.forEach((item, index) => {
        const line = document.createElement("div");
        line.className = "cart-line";

        const row = document.createElement("div");
        row.className = "d-flex align-items-center";

        const img = document.createElement("img");
        img.src = imageUrl(item.image);
        img.className = "cart-img";
        img.alt = item.name;

        const info = document.createElement("div");
        info.className = "ms-3 flex-grow-1";

        const title = document.createElement("h5");
        title.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = "Price: Rs " + item.price;

        const minus = document.createElement("button");
        minus.className = "qty-btn";
        minus.textContent = "−";
        minus.disabled = item.quantity <= 1;
        minus.onclick = () => changeCartQty(index, -1);

        const qty = document.createElement("strong");
        qty.textContent = " " + item.quantity + " ";

        const plus = document.createElement("button");
        plus.className = "qty-btn";
        plus.textContent = "+";
        plus.disabled = item.quantity >= 100;
        plus.onclick = () => changeCartQty(index, 1);

        const subtotal = document.createElement("p");
        subtotal.textContent = "Subtotal: Rs " + (item.price * item.quantity);

        const remove = document.createElement("button");
        remove.className = "btn btn-danger btn-sm";
        remove.textContent = "Remove";
        remove.onclick = () => removeCartItem(index);

        info.append(title, price, minus, qty, plus, subtotal, remove);
        row.append(img, info);
        line.append(row);
        box.append(line);
    });

    document.getElementById("cartTotal").textContent = getTotal();
}

// Change cart quantity
function changeCartQty(index, change) {
    if (!cart[index]) return;

    const newQuantity = cart[index].quantity + change;

    if (newQuantity >= 1 && newQuantity <= 100) {
        cart[index].quantity = newQuantity;
    }

    updateCart();
}

// Remove item
function removeCartItem(index) {
    cart.splice(index, 1);
    updateCart();
}

// Total
function getTotal() {
    return cart.reduce((sum, item) => {
        return sum + item.price * item.quantity;
    }, 0);
}

// Open cart page
function openCart() {
    hideAllPages();
    updateCart();

    document.getElementById("cartView").style.display = "block";
    document.body.style.overflow = "hidden";
}

// Close cart
function closeCart() {
    hideAllPages();
    document.body.style.overflow = "auto";
}

// Checkout page
function openCheckout(mode = "cart") {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    checkoutReturn = mode;

    hideAllPages();

    let summary = document.getElementById("checkoutSummary");
    summary.innerHTML = "";

    cart.forEach(item => {
        const p = document.createElement("p");
        p.textContent =
            item.name + " × " + item.quantity +
            " = Rs " + (item.price * item.quantity);
        summary.appendChild(p);
    });

    const total = document.createElement("h4");
    total.textContent = "Total Order Amount: Rs " + getTotal();
    summary.appendChild(total);

    document.getElementById("checkoutView").style.display = "block";
    document.body.style.overflow = "auto";
}

// Back from checkout
function closeCheckout() {
    document.getElementById("checkoutView").style.display = "none";

    if (checkoutReturn === "product") {
        document.getElementById("productView").style.display = "block";
        document.body.style.overflow = "hidden";
    } else {
        document.getElementById("cartView").style.display = "block";
        updateCart();
        document.body.style.overflow = "hidden";
    }
}

// Buy Now: direct checkout
function buyNow() {
    if (!currentProduct) {
        alert("Please select a bedsheet.");
        return;
    }

    // Buy Now checks out only the selected product
    cart = [{
        ...currentProduct,
        quantity: detailQty
    }];

    updateCart();
    openCheckout("product");
}

// WhatsApp message
function whatsappMessage(items, customer = null) {
    let message = "ROYAL BEDSHEET STORE - ORDER\n\n";

    items.forEach((item, index) => {
        message +=
            (index + 1) + ". " + item.name + "\n" +
            "Price: Rs " + item.price + "\n" +
            "Quantity: " + item.quantity + "\n" +
            "Subtotal: Rs " + (item.price * item.quantity) + "\n" +
            "Picture link: " + imageUrl(item.image) + "\n\n";
    });

    message += "TOTAL: Rs " + items.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    if (customer) {
        message +=
            "\n\nCustomer: " + customer.name +
            "\nPhone: " + customer.phone +
            "\nCity: " + customer.city +
            "\nAddress: " + customer.address;
    }

    return message;
}

// Open WhatsApp
function openWhatsApp(message) {
    const url = "https://wa.me/" + WHATSAPP_NUMBER +
        "?text=" + encodeURIComponent(message);

    window.open(url, "_blank");
}

// Current product WhatsApp
function whatsappCurrent() {
    if (!currentProduct) return;

    const item = {
        ...currentProduct,
        quantity: detailQty
    };

    openWhatsApp(whatsappMessage([item]));
}

// Cart WhatsApp
function whatsappCart() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    openWhatsApp(whatsappMessage(cart));
}

// Submit order
document.getElementById("checkoutForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const button = document.getElementById("placeOrderBtn");
    button.disabled = true;
    button.textContent = "Please wait...";

    const customer = {
        name: document.getElementById("customerName").value.trim(),
        phone: document.getElementById("customerPhone").value.trim(),
        city: document.getElementById("customerCity").value.trim(),
        address: document.getElementById("customerAddress").value.trim()
    };

    if (!customer.name || !customer.phone || !customer.city || !customer.address) {
        alert("Please complete all customer details.");
        button.disabled = false;
        button.textContent = "Complete Order";
        return;
    }

    const order = {
        items: cart.map(item => ({
            name: item.name,
            image: imageUrl(item.image),
            price: item.price,
            quantity: item.quantity
        })),
        total: getTotal(),
        ...customer
    };

    try {
        const response = await fetch("/api/orders", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(order)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(result.message || "Order could not be saved.");
        }

        // Show confirmation only after server saves the order
        hideAllPages();

        document.getElementById("thankCustomer").textContent =
            "Thank You " + customer.name + "! Your Order Is Confirmed.";

        document.getElementById("thankOrderId").textContent =
            "Your Order Number: " + result.orderId;

        document.getElementById("thankView").style.display = "block";

        cart = [];
        currentProduct = null;
        detailQty = 1;

        updateCart();
        document.getElementById("checkoutForm").reset();

        document.body.style.overflow = "auto";
        window.scrollTo(0, 0);

        // WhatsApp will NOT open automatically

    } catch (error) {
        console.error(error);
        alert(error.message || "Order could not be saved. Please try again.");
    } finally {
        button.disabled = false;
        button.textContent = "Complete Order";
    }
});

// Continue shopping
function continueShopping() {
    hideAllPages();
    document.body.style.overflow = "auto";
    window.scrollTo(0, 0);
}

// Search
function searchProducts() {
    const query = document.getElementById("searchBox").value.toLowerCase().trim();

    document.querySelectorAll(".product-item").forEach(card => {
        const name = (card.dataset.name || "").toLowerCase();
        card.style.display = name.includes(query) ? "" : "none";
    });
}

// Enter key search
document.getElementById("searchBox").addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchProducts();
    }
});

// Initial cart count
updateCart();
