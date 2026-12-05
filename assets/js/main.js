/*
 * CHOCO STORE — MAIN APPLICATION
 * File ini menghubungkan event tombol dengan fungsi katalog,
 * keranjang, navigasi mobile, dan checkout.
 */

(() => {
    const productGrid = document.getElementById("productGrid");
    const categoryList = document.getElementById("categoryList");
    const emptyProducts = document.getElementById("emptyProducts");

    const cartDrawer = document.getElementById("cartDrawer");
    const overlay = document.getElementById("overlay");
    const checkoutModal = document.getElementById("checkoutModal");

    let activeCategory = "all";

    // Format angka harga agar konsisten di seluruh halaman.
    const formatPrice = amount => window.Cart.formatRupiah(amount);

    // Escape data teks agar nama produk tidak diperlakukan sebagai HTML.
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    // Tampilkan kartu produk berdasarkan kategori yang dipilih.
    function renderProducts() {
        const visibleProducts = activeCategory === "all"
            ? window.PRODUCTS
            : window.PRODUCTS.filter(product => product.category === activeCategory);

        productGrid.innerHTML = visibleProducts.map(product => `
            <article class="product-card">
                <div class="product-image">
                    <img src="${product.image}" alt="${escapeHTML(product.name)}"
                         loading="lazy"
                         onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'">
                    <div class="product-placeholder">${escapeHTML(product.name)}</div>
                </div>

                <div class="product-info">
                    <div>
                        <p class="product-category">${escapeHTML(product.category)}</p>
                        <h3 class="product-name">${escapeHTML(product.name)}</h3>
                        <p class="product-price">${formatPrice(product.price)}</p>
                    </div>

                    <button class="add-cart-button" type="button"
                            data-add-product="${product.id}"
                            aria-label="Tambah ${escapeHTML(product.name)} ke keranjang">+</button>
                </div>
            </article>
        `).join("");

        emptyProducts.classList.toggle("hidden", visibleProducts.length > 0);
    }

    // Buat tombol kategori secara otomatis dari data produk.
    function renderCategories() {
        const categories = [...new Set(window.PRODUCTS.map(product => product.category))];

        categoryList.innerHTML = `
            <button class="category-button active" data-category="all" type="button">Semua</button>
            ${categories.map(category => `
                <button class="category-button" data-category="${escapeHTML(category)}" type="button">
                    ${escapeHTML(category)}
                </button>
            `).join("")}
        `;
    }

    // Buka panel keranjang dan tampilkan data terbaru.
    function openCart() {
        window.Cart.renderCart();
        cartDrawer.classList.add("open");
        cartDrawer.setAttribute("aria-hidden", "false");
        overlay.classList.add("show");
        document.body.classList.add("no-scroll");
    }

    // Tutup panel keranjang.
    function closeCart() {
        if (document.activeElement && cartDrawer.contains(document.activeElement)) {
            document.activeElement.blur();
        }
        cartDrawer.classList.remove("open");
        cartDrawer.setAttribute("aria-hidden", "true");

        // Overlay tetap terbuka jika modal checkout sedang tampil.
        if (!checkoutModal.classList.contains("open")) {
            overlay.classList.remove("show");
            document.body.classList.remove("no-scroll");
        }
    }

    // Tutup seluruh panel/modal yang sedang terbuka.
    function closeAllPanels() {
        if (document.activeElement && (cartDrawer.contains(document.activeElement) || checkoutModal.contains(document.activeElement))) {
            document.activeElement.blur();
        }
        cartDrawer.classList.remove("open");
        cartDrawer.setAttribute("aria-hidden", "true");
        checkoutModal.classList.remove("open");
        checkoutModal.setAttribute("aria-hidden", "true");
        overlay.classList.remove("show");
        document.body.classList.remove("no-scroll");
    }

    // Event delegation: satu listener menangani tombol tambah produk.
    productGrid.addEventListener("click", event => {
        const addButton = event.target.closest("[data-add-product]");
        if (!addButton) return;

        window.Cart.addItem(addButton.dataset.addProduct);
        openCart();
    });

    // Event delegation untuk filter kategori.
    const categoryToggle = document.getElementById("categoryToggle");
    const activeCategoryLabel = document.getElementById("activeCategoryLabel");

    if (categoryToggle) {
        categoryToggle.addEventListener("click", () => {
            const isOpen = categoryList.classList.toggle("open");
            categoryToggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    categoryList.addEventListener("click", event => {
        const categoryButton = event.target.closest("[data-category]");
        if (!categoryButton) return;

        activeCategory = categoryButton.dataset.category;

        categoryList.querySelectorAll(".category-button").forEach(button => {
            button.classList.toggle("active", button === categoryButton);
        });

        if (activeCategoryLabel) {
            activeCategoryLabel.textContent = `Filter: ${categoryButton.textContent.trim()}`;
        }

        if (categoryToggle) {
            categoryList.classList.remove("open");
            categoryToggle.setAttribute("aria-expanded", "false");
        }

        renderProducts();
    });

    // Event delegation untuk tombol quantity dan hapus di keranjang.
    document.getElementById("cartItems").addEventListener("click", event => {
        const actionButton = event.target.closest("[data-cart-action]");
        if (!actionButton) return;

        const productId = actionButton.dataset.productId;
        const action = actionButton.dataset.cartAction;

        if (action === "increase") window.Cart.changeQuantity(productId, 1);
        if (action === "decrease") window.Cart.changeQuantity(productId, -1);
        if (action === "remove") window.Cart.removeItem(productId);
    });

    // Hubungkan tombol navigasi dan panel.
    document.getElementById("openCartButton").addEventListener("click", openCart);
    document.getElementById("closeCartButton").addEventListener("click", closeCart);
    document.getElementById("continueShoppingButton").addEventListener("click", closeAllPanels);
    document.getElementById("checkoutButton").addEventListener("click", () => {
        closeCart();
        window.Checkout.open();
        overlay.classList.add("show");
    });

    document.getElementById("closeCheckoutButton").addEventListener("click", closeAllPanels);
    overlay.addEventListener("click", closeAllPanels);

    // Tutup panel dengan tombol Escape.
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeAllPanels();
    });

    // Navigasi mobile: buka/tutup menu dan tutup setelah link dipilih.
    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");

    menuToggle.addEventListener("click", () => {
        const isOpen = navMenu.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navMenu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });

    // Tahun footer otomatis mengikuti tahun saat ini.
    document.getElementById("currentYear").textContent = new Date().getFullYear();

    // Inisialisasi pertama kali saat halaman selesai dimuat.
    renderCategories();
    renderProducts();
    window.Cart.renderCart();
})();
