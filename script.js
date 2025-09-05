const cartEmpty = document.querySelector(".cart");
const cartOrders = document.querySelector(".cart-orders");
const confirmedOrderButton = document.querySelector(".confirm-order");
const cartOrderContainer = document.querySelector(".order-confirmed");
const cartOrderTotal = document.querySelector(".cart-order-total");
const totalOrder = document.querySelector(".total-order");
const totalPriceEl = document.querySelector(".total-price");
const cartCount = document.querySelector(".cart-title");
const cartFooter = document.querySelector(".cartFooter");
const cartOrderItem = document.querySelector(".cart-orders-object");
const overlayBackground = document.querySelector(".overlay");

// ... the cart logic starts here ...
let cart = {};

function updateCart() {
  cartOrderItem.innerHTML = "";

  let total = 0;
  let totalQty = 0;

  Object.values(cart).forEach((item) => {
    const li = document.createElement("li");
    li.classList.add("cart-order-item");

    li.innerHTML = `

        <div class="cart-order-details">
            <div class="cart-order-info">
              <h4>${item.name}</h4>
              <span class="cart-order-quantity">${item.quantity}x</span>
              <span class="cart-order-price">@ $${item.price.toFixed(2)}</span>
              <span class="cart-order-total">$${(
                item.price * item.quantity
              ).toFixed(2)}</span>
            </div>
            <div class="cart-order-image">
              <img
                src="assets/images/icon-remove-item.svg"
                alt="icon-remove-item"
                data-id="${item.id}"
              />
            </div>
          </div>
        
        `;
    cartOrderItem.appendChild(li);

    totalQty += item.quantity;
    total += item.price * item.quantity;
  });

  //Update cart header and totals
  cartCount.textContent = totalQty;
  if (totalPriceEl) totalPriceEl.textContent = `$${total.toFixed(2)}`;

  //Toggle empty vs filled cart

  if (totalQty === 0) {
    cartEmpty.style.display = "block";
    cartOrders.style.display = "none";
    cartFooter.style.display = "none";
  } else {
    cartEmpty.style.display = "none";
    cartOrders.style.display = "block";
    cartFooter.style.display = "block";
  }
}

//Handle  "Add to cart" -> to show + and - control

document.querySelectorAll(".product-item").forEach((product) => {
  const addButton = product.querySelector(".add-to-cart");
  if (!addButton) return; // prevent error if not found

  const id = product.dataset.id;
  const name = product.querySelector("h2").textContent;
  const price = parseFloat(
    product.querySelector(".price").textContent.replace("$", "")
  );

  addButton.addEventListener("click", () => {
    cart[id] = { id, name, price, quantity: 1 };
    switchToQuantityControl(product, cart[id]);
    updateCart();
  });
});

//Replace "add to cart button" with "quantity control button"
function switchToQuantityControl(product, item) {
  const controlBtn = document.createElement("div"); // ✅ use div, not button
  controlBtn.classList.add("add-to-cart-button");
  controlBtn.innerHTML = `
    <img
      src="assets/images/icon-decrement-quantity.svg"
      alt="icon-decrement-quantity"
      class="decrement-quantity"
      data-id="${item.id}"
    />
    <span class="number">${item.quantity}</span>
    <img
      src="assets/images/icon-increment-quantity.svg"
      alt="icon-increment-quantity"
      class="increment-quantity"
      data-id="${item.id}"
    />
  `;

  const oldEl =
    product.querySelector(".add-to-cart") ||
    product.querySelector(".add-to-cart-button");
  if (oldEl) oldEl.replaceWith(controlBtn);

  // Add event listeners
  const incrementBtn = controlBtn.querySelector(".increment-quantity");
  const decrementBtn = controlBtn.querySelector(".decrement-quantity");

  incrementBtn.addEventListener("click", () => {
    cart[item.id].quantity++;
    controlBtn.querySelector(".number").textContent = cart[item.id].quantity;
    updateCart();
  });

  decrementBtn.addEventListener("click", () => {
    cart[item.id].quantity--;
    if (cart[item.id].quantity <= 0) {
      delete cart[item.id];
      switchToAddToCart(product);
    } else {
      controlBtn.querySelector(".number").textContent = cart[item.id].quantity;
    }
    updateCart();
  });
}

// Restore "add to cart button"
function switchToAddToCart(product) {
  const addButton = document.createElement("button");
  addButton.classList.add("add-to-cart");
  addButton.innerHTML = `
    <img src="assets/images/icon-add-to-cart.svg" alt="add-to-cart" />
    <span>Add to Cart</span>
  `;

  const oldEl =
    product.querySelector(".add-to-cart-button") ||
    product.querySelector(".add-to-cart");
  if (oldEl) oldEl.replaceWith(addButton);

  // Reattach event listener
  addButton.addEventListener("click", () => {
    const id = product.dataset.id;
    const name = product.querySelector("h2").textContent;
    const price = parseFloat(
      product.querySelector(".price").textContent.replace("$", "")
    );
    cart[id] = { id, name, price, quantity: 1 };
    switchToQuantityControl(product, cart[id]);
    updateCart();
  });
}

// Remove product example
cartOrders.addEventListener("click", (event) => {
  if (event.target.tagName === "IMG") {
    const id = event.target.dataset.id;
    const product = document.querySelector(`[data-id="${id}"]`);

    if (cart[id].quantity > 1) {
      cart[id].quantity--;

      const quantityEl = product.querySelector(".number");
      quantityEl.textContent = cart[id].quantity;
    } else {
      delete cart[id];
      switchToAddToCart(product);
    }

    updateCart();
  }
});

//Confirm order handler
confirmedOrderButton.addEventListener("click", () => {
  if (Object.keys(cart).length === 0) return;

  // Clear old content
  cartOrderContainer.innerHTML = "";

  const confirmedImg = document.createElement("div");
  confirmedImg.classList.add("order-confirmed-img");

  confirmedImg.innerHTML = `
       <img src="assets/images/icon-order-confirmed.svg" alt="icon-order-confirmed" />
    <h1>Order Confirmed</h1>
    <p>We hope you enjoy your food!</p>
`;

  // Outer wrapper expected by CSS
  const confirmedWrapper = document.createElement("div");
  confirmedWrapper.classList.add("order-confirmed-list");

  // Create Order List
  const wrapper = document.createElement("div");
  wrapper.classList.add("cart-orders-list");

  const ul = document.createElement("ul");

  let grandTotal = 0;

  Object.values(cart).forEach((item) => {
    const itemTotal = item.price * item.quantity;
    grandTotal += itemTotal;

    const li = document.createElement("li");
    li.classList.add("cart-order-item");
    li.innerHTML = `
            
              <div class="cart-img">
                <img src="assets/images/image-${item.id}-thumbnail.jpg" alt="${
      item.name
    }" />
              </div>
              <div class="cart-order-details">
                <div class="cart-order-info">
                  <h4>${item.name}</h4>
                  <span class="cart-order-quantity">${item.quantity}x</span>
                  <span class="cart-order-price">@ $${item.price.toFixed(
                    2
                  )}</span>
                </div>
                <div class="cart-order-image">
                  <span class="cart-order-total">$${itemTotal.toFixed(2)}</span>
                </div>
              </div>
      `;
    ul.appendChild(li);
  });
  wrapper.appendChild(ul);

  //Add Grand Total and button
  const footer = document.createElement("div");
  footer.classList.add("cart-order-footer");

  footer.innerHTML = `

      <div class="total-order">
                <h5>Order Total</h5>
                <h3 class="total-price">$${grandTotal.toFixed(2)}</h3>
              </div>
            </div>

            <div>
              <button class="start-new-order">Start New Order</button>
            </div>

`;

  // Clear old list if any and insert new list

  cartOrderContainer.innerHTML = "";
  confirmedWrapper.appendChild(confirmedImg);
  confirmedWrapper.appendChild(wrapper);
  confirmedWrapper.appendChild(footer);
  cartOrderContainer.appendChild(confirmedWrapper);

  overlayBackground.classList.remove("hidden");
  cartOrderContainer.style.display = "flex";

  // Start new order
  footer.querySelector(".start-new-order ").addEventListener("click", () => {
    cart = {};
    document.querySelectorAll(".product-item").forEach((product) => {
      switchToAddToCart(product);
    });
    updateCart();
    overlayBackground.classList.add("hidden");
    cartOrderContainer.style.display = "none";
  });
});
