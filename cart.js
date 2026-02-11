// ======= Load Cart =======
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// ======= Add to Cart Function =======
function addToCart(button) {
  const product = {
    id: button.dataset.id,
    name: button.dataset.name,
    price: Number(button.dataset.price),
    image: button.dataset.image,
    quantity: 1
  };

  const existing = cart.find(item => item.id === product.id);
  if (existing) existing.quantity += 1;
  else cart.push(product);

  localStorage.setItem("cart", JSON.stringify(cart));
  alert(`${product.name} added to cart`);
  renderCart(); // update cart if on cart page
}

// ======= Render Cart =======
function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  if (!cartItems || !cartTotal) return;

  cartItems.innerHTML = "";
  let total = 0;

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
    cartTotal.innerText = "0";
    return;
  }

  cart.forEach(item => {
    total += item.price * item.quantity;
    cartItems.innerHTML += `
      <div class="cart-item">
        <img src="image/${item.image}" alt="${item.name}">
        <div class="cart-info">
          <h4>${item.name}</h4>
          <p>Rs. ${item.price.toLocaleString()} × ${item.quantity}</p>
          <button onclick="removeItem('${item.id}')">Remove</button>
        </div>
      </div>
    `;
  });

  cartTotal.innerText = total.toLocaleString();
}

// ======= Remove Item =======
function removeItem(id) {
  cart = cart.filter(item => item.id !== id);
  localStorage.setItem("cart", JSON.stringify(cart));
  renderCart();
}

// ======= Initialize =======
document.addEventListener("DOMContentLoaded", () => {
  renderCart();


  // Bind Add-to-Cart buttons (if on index/product pages)
  document.querySelectorAll(".add-to-cart").forEach(btn => {
    btn.addEventListener("click", () => addToCart(btn));
  });
});
