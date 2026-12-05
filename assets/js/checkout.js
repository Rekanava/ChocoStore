/*
 * CHOCO STORE — CHECKOUT MODULE
 * Menampilkan ringkasan pesanan dan menyusun pesan WhatsApp.
 *
 * Penting:
 * - Website ini tidak memverifikasi pembayaran.
 * - Tombol hanya membuka WhatsApp dengan teks pesanan.
 * - Pembeli tetap harus menekan tombol SEND/KIRIM di WhatsApp.
 */

(() => {
    const checkoutModal = document.getElementById("checkoutModal");
    const checkoutItems = document.getElementById("checkoutItems");
    const checkoutTotal = document.getElementById("checkoutTotal");
    const checkoutForm = document.getElementById("checkoutForm");
    const sendOrderButton = document.getElementById("sendOrderButton");
    const qrisImage = document.getElementById("qrisImage");
    const qrisPlaceholder = document.getElementById("qrisPlaceholder");

    // Sembunyikan teks placeholder jika file QRIS tersedia.
    qrisImage.addEventListener("load", () => {
        qrisPlaceholder.style.display = "none";
    });

    // Render ulang ringkasan berdasarkan data keranjang terkini.
    function renderCheckoutSummary() {
        const items = window.Cart.getDetailedCart();

        checkoutItems.innerHTML = items.map(item => `
            <div class="checkout-line">
                <span>${escapeHTML(item.name)} × ${item.quantity}</span>
                <strong>${window.Cart.formatRupiah(item.lineTotal)}</strong>
            </div>
        `).join("");

        checkoutTotal.textContent = window.Cart.formatRupiah(window.Cart.getTotal());
    }

    // Buka modal checkout dan tampilkan ringkasan terbaru.
    function openCheckout() {
        if (window.Cart.getItemCount() === 0) return;

        renderCheckoutSummary();
        checkoutModal.classList.add("open");
        checkoutModal.setAttribute("aria-hidden", "false");
        document.body.classList.add("no-scroll");
    }

    // Tutup modal checkout.
    function closeCheckout() {
        checkoutModal.classList.remove("open");
        checkoutModal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("no-scroll");
    }

    // Buat teks pesanan yang akan diteruskan ke WhatsApp admin.
    function buildWhatsAppMessage(customer) {
        const items = window.Cart.getDetailedCart();

        const itemLines = items.map((item, index) =>
            `${index + 1}. ${item.name} (${item.quantity}x) — ${window.Cart.formatRupiah(item.lineTotal)}`
        );

        return [
            `Halo ${window.STORE_CONFIG.storeName}, saya ingin memesan:`,
            "",
            ...itemLines,
            "",
            `Total: ${window.Cart.formatRupiah(window.Cart.getTotal())}`,
            "",
            `Nama: ${customer.name}`,
            `Nomor WhatsApp: ${customer.phone}`,
            `Catatan: ${customer.note || "-"}`,
            "",
            "Saya akan mengirimkan bukti pembayaran jika diperlukan. Mohon konfirmasi pesanan saya.",
        ].join("\n");
    }

    // Validasi form sebelum membuka WhatsApp.
    function sendOrder() {
        if (!checkoutForm.reportValidity()) return;

        if (window.Cart.getItemCount() === 0) {
            alert("Keranjang masih kosong.");
            closeCheckout();
            return;
        }

        const formData = new FormData(checkoutForm);
        const customer = {
            name: String(formData.get("customerName")).trim(),
            phone: String(formData.get("customerPhone")).trim(),
            note: String(formData.get("customerNote")).trim()
        };

        if (!customer.name || !customer.phone) {
            alert("Nama dan nomor WhatsApp wajib diisi.");
            return;
        }

        const phoneNumber = window.STORE_CONFIG.whatsappNumber;

        // Nomor harus diisi sebelum website dipublikasikan.
        if (!/^\d{9,15}$/.test(phoneNumber) || phoneNumber === "6281234567890") {
            alert("Nomor WhatsApp toko belum dikonfigurasi. Hubungi pengelola toko.");
            return;
        }

        const message = buildWhatsAppMessage(customer);
        const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

        // Buka WhatsApp di tab baru; pembeli tetap harus mengirim pesannya.
        window.open(whatsappURL, "_blank", "noopener,noreferrer");
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);
    }

    sendOrderButton.addEventListener("click", sendOrder);

    window.Checkout = {
        open: openCheckout,
        close: closeCheckout
    };
})();
