/*
 * CHOCO STORE — CART MODULE
 * Mengelola isi keranjang dan penyimpanan sementara di browser.
 *
 * Catatan:
 * LocalStorage hanya tersimpan di browser/perangkat pembeli.
 * Data ini bukan database pesanan toko.
 */

(() => {
    const STORAGE_KEY = "chocostore_cart";

    // Baca keranjang dari LocalStorage. Jika data rusak, mulai dari array kosong.
    function loadCart() {
        try {
            const savedCart = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            return Array.isArray(savedCart) ? savedCart : [];
        } catch (error) {
            console.warn("Data keranjang tidak dapat dibaca:", error);
            return [];
        }
    }

    let cart = loadCart();

    // Simpan setiap perubahan keranjang ke browser.
    function saveCart() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    }

    // Pastikan ID produk valid dan jumlah merupakan angka positif.
    function addItem(productId) {
        const product = window.PRODUCTS.find(item => item.id === Number(productId));
        if (!product) return;

        const existingItem = cart.find(item => item.id === product.id);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ id: product.id, quantity: 1 });
        }

        saveCart();
        renderCart();
    }

    // Ubah jumlah produk. Jumlah minimum adalah 1.
    function changeQuantity(productId, change) {
        const item = cart.find(entry => entry.id === Number(productId));
        if (!item) return;

        item.quantity += Number(change);

        if (item.quantity <= 0) {
            cart = cart.filter(entry => entry.id !== item.id);
        }

        saveCart();
        renderCart();
    }

    // Hapus satu jenis produk dari keranjang.
    function removeItem(productId) {
        cart = cart.filter(item => item.id !== Number(productId));
        saveCart();
        renderCart();
    }

    // Gabungkan data keranjang dengan data produk terbaru.
    function getDetailedCart() {
        return cart
            .map(cartItem => {
                const product = window.PRODUCTS.find(item => item.id === cartItem.id);
                if (!product) return null;

                return {
                    ...product,
                    quantity: cartItem.quantity,
                    lineTotal: product.price * cartItem.quantity
                };
            })
            .filter(Boolean);
    }

    // Hitung total jumlah unit produk.
    function getItemCount() {
        return cart.reduce((total, item) => total + item.quantity, 0);
    }

    // Hitung total harga seluruh produk.
    function getTotal() {
        return getDetailedCart().reduce((total, item) => total + item.lineTotal, 0);
    }

    // Format angka menjadi format Rupiah.
    function formatRupiah(amount) {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
        }).format(amount);
    }

    // Render drawer keranjang dan angka counter navbar.
    function renderCart() {
        const cartItemsElement = document.getElementById("cartItems");
        const cartCountElement = document.getElementById("cartCount");
        const cartSubtotalElement = document.getElementById("cartSubtotal");
        const cartEmptyElement = document.getElementById("cartEmpty");
        const cartFooterElement = document.getElementById("cartFooter");

        const detailedCart = getDetailedCart();

        cartCountElement.textContent = getItemCount();
        cartSubtotalElement.textContent = formatRupiah(getTotal());

        // Tampilkan pesan kosong jika tidak ada item.
        const isEmpty = detailedCart.length === 0;
        cartEmptyElement.classList.toggle("show", isEmpty);
        cartFooterElement.classList.toggle("hidden", isEmpty);

        cartItemsElement.innerHTML = detailedCart.map(item => `
            <article class="cart-item">
                <div class="cart-item-image">
                    <img src="${item.image}" alt="${escapeHTML(item.name)}"
                         onerror="this.style.display='none'; this.nextElementSibling.style.display='block'">
                    <span>${escapeHTML(item.name)}</span>
                </div>

                <div>
                    <h3 class="cart-item-name">${escapeHTML(item.name)}</h3>
                    <p class="cart-item-price">${formatRupiah(item.price)}</p>

                    <div class="quantity-control">
                        <button type="button" data-cart-action="decrease"
                                data-product-id="${item.id}" aria-label="Kurangi">−</button>
                        <span>${item.quantity}</span>
                        <button type="button" data-cart-action="increase"
                                data-product-id="${item.id}" aria-label="Tambah">+</button>
                        <button type="button" class="remove-item"
                                data-cart-action="remove"
                                data-product-id="${item.id}">Hapus</button>
                    </div>
                </div>
            </article>
        `).join("");
    }

    // Escape teks dari data produk sebelum dimasukkan ke HTML.
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    // API yang dipakai oleh file main.js dan checkout.js.
    window.Cart = {
        addItem,
        changeQuantity,
        removeItem,
        getDetailedCart,
        getItemCount,
        getTotal,
        formatRupiah,
        renderCart
    };
})();
