// ======= Load Cart =======
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// ======= Add to Cart Function =======
function addToCart(button) {
  const product = {
    id:       button.dataset.id,
    name:     button.dataset.name,
    price:    Number(button.dataset.price),
    image:    button.dataset.image,
    quantity: 1
  };

  const existing = cart.find(item => item.id === product.id);
  if (existing) existing.quantity += 1;
  else cart.push(product);

  localStorage.setItem("cart", JSON.stringify(cart));
  alert(`${product.name} added to cart`);
  renderCart();
}

// ======= Render Cart =======
function renderCart() {
  const cartItems = document.getElementById("cartItems");
  const cartTotal = document.getElementById("cartTotal");
  if (!cartItems || !cartTotal) return;

  cartItems.innerHTML = "";
  let total = 0;

 const emptyCart = document.getElementById("emptyCart");

if (cart.length === 0) {
  emptyCart.style.display = "block";
  cartItems.style.display = "none";
  cartTotal.innerText = "0";
  return;
} else {
  emptyCart.style.display = "none";
  cartItems.style.display = "block";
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

// NOTE: proceedToCheckout() lives in script.js — do not define it here.

// ======= Initialize =======
document.addEventListener("DOMContentLoaded", () => {
  renderCart();

  document.querySelectorAll(".add-to-cart").forEach(btn => {
    btn.addEventListener("click", () => addToCart(btn));
  });
});