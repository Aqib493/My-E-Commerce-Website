let categories = []
let products = []

let currentUser = {
    name: "",
    email: "",
    phone: "",
    address: ""
}

let recentlyViewed = []
let filteredProducts = []
let cart = []
let orders = []
let currentOrderSteps = 1;


async function loadData() {
    try {
        const response = await fetch("data.json")
        if (!response.ok) {
            throw new Error("Failed to load data")
        }
        const data = await response.json()
        categories = data.categories
        products = data.products

        initializeApp()

    } catch (error) {
        console.error("Error loading data:", error)

        document.body.innerHTML = '<div style="text-align:center; margin-top:50px;"><h2>Error loading data. Please refresh the page</h2></div>'
    }
}

function initializeApp() {
    loadCartData();
    loadUserData();
    loadOrderstData();
    loadRecentlyViewed();
    renderCategories();
    showpage("home");
}

document.addEventListener("DOMContentLoaded", function () {
    loadData()
})


function showpage(pageId) {
    const pages = document.querySelectorAll(".page")
    pages.forEach(page => page.classList.add("hidden"))

    const targetpage = document.getElementById(pageId + "Page")
    if (targetpage) {
        targetpage.classList.remove("hidden")
    }

    switch (pageId) {
        case "home":
            renderCategories();
            break;
        case "cart":
            renderCart();
            break;
        case "orders":
            renderOrderSteps();
            break;
        case "account":
            loaduserAccountPage();
            break;
    }
}


function toggleSidebar(){
    const sidebar = document.querySelector(".sidebar")
    const overlay = document.querySelector(".sidebar-overlay")

    sidebar.classList.toggle("active")
    overlay.classList.toggle("active")
}


function searchProducts() {
    const searchTerm = document.getElementById("searchInput").value.toLowerCase();
    if (searchTerm.trim() === "") return;

    filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm) ||
        product.brand.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm)
    );

    document.getElementById("categoryTitle").textContent = `Search results for "${searchTerm}"`;
    populateFilters();
    renderProducts();
    showpage("category")
}


function renderCategories() {
    const categoryGrid = document.getElementById("categoryGrid");
    categoryGrid.innerHTML = "";

    categories.forEach(category => {
        const categoryCard = document.createElement("div");
        categoryCard.className = "category-card";
        categoryCard.onclick = () => showCategory(category.id)

        let cardContent = `
            <img src="${category.image}" alt="${category.name}">
            <div class="category-card-content">
                <h3>${category.name}</h3>
                <p>${category.description}</p>
        `;

        if (category.isRecentlyViewed) {
            if (recentlyViewed.length === 0) {
                cardContent += `<p><em>No recently viewed products</em></p>`
            } else {
                cardContent += `<p>You have ${recentlyViewed.length} recently viewed items</p>`
            }
        }

        cardContent += `
            <a href="#" class="category-btn">View products</a>
            </div>
        `;
        categoryCard.innerHTML = cardContent;
        categoryGrid.appendChild(categoryCard)
    })
}


function showCategory(categoryId) {
    if (categoryId === "recently-viewed") {
        filteredProducts = products.filter(product => recentlyViewed.includes(product.id))
        document.getElementById("categoryTitle").textContent = "Recently Viewed Products"
    } else {
        filteredProducts = products.filter(product => product.category === categoryId)
        const category = categories.find(cat => cat.id === categoryId)
        document.getElementById("categoryTitle").textContent = category.name
    }

    populateFilters();
    renderProducts()
    showpage("category")
}


function populateFilters() {
    const brandFilter = document.getElementById("brandFilter")
    const brands = [...new Set(filteredProducts.map(product => product.brand))]

    brandFilter.innerHTML = `<option value="">All Brands</option>`;
    brands.forEach(brand => {
        const option = document.createElement("option")
        option.value = brand;
        option.textContent = brand;
        brandFilter.appendChild(option)
    })
}


function applyFilters() {
    const sortBy = document.getElementById("sortBy").value;
    const maxPrice = parseInt(document.getElementById("priceRange").value)
    const selectedBrand = document.getElementById("brandFilter").value

    document.getElementById("priceValue").textContent = "PKR" + maxPrice;

    let filtered = filteredProducts.filter(product => {
        if (product.price > maxPrice) return false;
        if (selectedBrand && product.brand !== selectedBrand) return false;
        return true;
    })

    switch (sortBy) {
        case "price-low":
            filtered.sort((a, b) => a.price - b.price)
            break;
        case "price-high":
            filtered.sort((a, b) => b.price - a.price)
            break;
        case "rating":
            filtered.sort((a, b) => b.rating - a.rating)
            break;
        default:
            break;
    }

    renderProducts(filtered);
}


function renderProducts(products = filteredProducts) {
    const productGrid = document.getElementById("productGrid")
    productGrid.innerHTML = "";

    if (products.length === 0) {
        productGrid.innerHTML = `<p>No product found matching your criteria</p>`;
        return
    }

    products.forEach(product => {
        const productCard = document.createElement("div");
        productCard.className = "product-card";

        productCard.onclick = () => showProduct(product.id)

        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="product-card-content">
                <div class="product-brand">${product.brand}</div>
                <h3>${product.name}</h3>
                <div class="product-rating">
                    ${"★".repeat(Math.floor(product.rating))}${"☆".repeat(5 - Math.floor(product.rating))}
                    ${product.rating}
                </div>
                <div class="product-price">
                    <span class="current-price">PKR${product.price}</span>
                    <span class="original-price">PKR${product.originalPrice}</span>
                    <span class="discount">${product.discount}% OFF</span>
                </div>
            </div>
        `;

        productGrid.appendChild(productCard);
    })
}



function showProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return

    if (!recentlyViewed.includes(productId)) {
        recentlyViewed.unshift(productId);
        if (recentlyViewed.length > 10) {
            recentlyViewed.pop()
        }
        saveRecentlyViewed()
    }

    const productDetail = document.getElementById("productDetail");
    const deliveryDate = new Date()
    deliveryDate.setDate(deliveryDate.getDate() + 7)

    productDetail.innerHTML = `
        <div>
            <img src="${product.image}" alt="${product.name}" class="product-image">
        </div>
        <div class="product-info">
            <h1>${product.name}</h1>
            <div class="brand">${product.brand}</div>
            <div class="product-rating">
                ${"★".repeat(Math.floor(product.rating))}${"☆".repeat(5 - Math.floor(product.rating))}
                ${product.rating}/5
            </div>
            <div class="product-price">
                <span class="current-price">PKR${product.price}</span>
                <span class="original-price">PKR${product.originalPrice}</span>
                <span class="discount">${product.discount}% OFF</span>
            </div>
            <div class="description">${product.description}</div>
            
            <div class="product-option">
                ${product.colors.length > 0 ? `
                    <div class="option-group">
                        <label> Color:</label>
                        <select id="selectedColor">
                            ${product.colors.map(color => `<option value="${color}">${color}</option>`).join("")}
                        </select>
                    </div>
                ` : ""}
                
                ${product.sizes.length > 0 ? `
                    <div class="option-group">
                        <label> Size:</label>
                        <select id="selectedSize">
                            ${product.sizes.map(size => `<option value="${size}">${size}</option>`).join("")}
                        </select>
                    </div>
                ` : ""}
            </div>
            
            <div class="address-section">
                <h3>Delivery Address</h3> 
                ${currentUser.address ? `
                    <p>${currentUser.address}</p>
                    <button class="btn-secondary" onclick="showpage('account')">Change Address</button>
                ` : `
                    <p>No address added</p>
                    <button class="btn-secondary" onclick="showpage('account')">Add Address</button>
                `}
            </div>

            <div class="delivery-info">
                <h4>Delivery Information</h4>
                <p>📅 Delivery by ${deliveryDate.toLocaleDateString()}</p>
                <p>🚚 10 days return policy</p>
                <p>💰 Cash on delivery available</p>
            </div>

            <div class="product-actions">
                <button class="btn-primary" onclick="addToCart(${product.id})">Add to Cart</button>
                <button class="btn-secondary" onclick="buyNow(${product.id})">Buy Now</button>
            </div>
        </div>
    `;
    showpage("product")
}


function buyNow(productId) {
    addToCart(productId)
    showpage("cart")
}


function addToCart(productId) {
    const product = products.find(p => p.id === productId)
    if (!product) return;

    const selectedColor = document.getElementById("selectedColor")?.value || " ";
    const selectedSize = document.getElementById("selectedSize")?.value || " ";

    const existingItem = cart.find(item => item.id === productId && item.color === selectedColor && item.size === selectedSize)

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: productId,
            name: product.name,
            brand: product.brand,
            price: product.price,
            originalPrice: product.originalPrice,
            discount: product.discount,
            image: product.image,
            color: selectedColor,
            size: selectedSize,
            quantity: 1
        })
    }

    updateCartCount();
    saveCartData();
    renderCart();
    alert("Product added to cart")
}


function renderCart() {
    const cartItems = document.getElementById("cartItems");
    const cartSummary = document.getElementById("cartSummary")

    if (cart.length === 0) {
        cartItems.innerHTML = `<p>Your cart is empty. <a href="#" onclick="showpage(\'home\')">Continue Shopping</a></p>`;
        cartSummary.innerHTML = '';
        return;
    }

    cartItems.innerHTML = '';
    let totalOriginal = 0;
    let totalDiscounted = 0;

    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        const itemOriginalTotal = item.originalPrice * item.quantity;
        totalOriginal += itemOriginalTotal;
        totalDiscounted += itemTotal;

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";
        cartItem.innerHTML = `
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-details">
        <h3>${item.name}</h3>
        <div class="product-brand">  ${item.brand}</div>
        ${item.color ? `<p>Color:   ${item.color}</p>` : ""}
        ${item.size ? `<p>Size  :   ${item.size}</p>` : ""}
        <div class="product-price">
        <span class="current-price">PKR${item.price}</span>
        <span class="original-price">PKR${item.originalPrice}</span>
        <span class="discount">${item.discount}% OFF</span>
        </div>
        <div class="quantity-controls">
        <button class="quantity-btn" onclick="updateQuantity(${index}, -1)">-</button>
        <input type="number" class="quantity-input" value="${item.quantity}" min="1"
        onchange="updateQuantity(${index},0,this.value)">
         <button class="quantity-btn" onclick="updateQuantity(${index}, 1)">+</button>
         </div>
         <p>Total: PKR${itemTotal}</p>
         </div>
         <button class="btn-secondary" onclick="removeFromCart(${index})">Remove</button>
         `;
        cartItems.appendChild(cartItem)
    })

    const deliveryCharges = totalDiscounted > 500 ? 0 : 50;
    const finalTotal = totalDiscounted + deliveryCharges;

    cartSummary.innerHTML = `<h3>Price Details</h3>
    <div class="summary-row">
    <span>Total MRP:</span>
    <span>PKR${totalOriginal}</span>
    </div>
     <div class="summary-row">
    <span>Discount:</span>
    <span>PKR${totalOriginal - totalDiscounted}</span>
    </div>
     <div class="summary-row">
    <span>Delivery Charges:</span>
    <span>${deliveryCharges === 0 ? "FREE" : "PKR" + deliveryCharges}</span>
    </div>
    <div class="summary-divider"></div>
     <div class="summary-row">
    <span><strong><b>Total Amount:</b></strong></span>
    <span><strong>PKR${finalTotal}</strong></span>
    </div>
    
    <button class="btn-primary" onclick="proceedToCheckout()"
    style="width:100%; margin-top:20px";>
    Place Order
    </button>`
}




function updateQuantity(index, change, newvalue = null) {
    if (newvalue !== null) {
        cart[index].quantity = Math.max(1, parseInt(newvalue) || 1)
    } else {
        cart[index].quantity = Math.max(1, cart[index].quantity + change)
    }
    updateCartCount();
    saveCartData();
    renderCart();
}


function renderOrderSteps() {
    const orderSteps = document.getElementById("orderSteps")

    if (currentOrderSteps === 1) {
        if (!currentUser.name || !currentUser.phone || !currentUser.address) {
            orderSteps.innerHTML = `
            <div class="order-form">
            <h2>Step 1: Enter Your Details</h2>
            <div class="form-group">
            <label for="orderName">Name:</label>
            <input type="text" id="orderName" value="${currentUser.name}" placeholder="Enter your name">
            </div>
            <div class="form-group">
            <label for="orderPhone">Phone Number:</label>
            <input type="tel" id="orderPhone" value="${currentUser.phone}" placeholder="Enter your phone number">
            </div>
            <div class="form-group">
            <label for="orderAddress">Address:</label>
            <textarea  id="orderAddress"  placeholder="Enter your complete address">${currentUser.address}</textarea>
            </div>
            <button class="btn-primary" onclick="saveOrderDetails()">Continue to Summary</button>
            </div>`
        } else {
            currentOrderSteps = 2;
            renderOrderSteps()
        }
    } else if (currentOrderSteps === 2) {
        const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0)
        const deliveryCharges = cartTotal > 500 ? 0 : 50;
        const finalTotal = cartTotal + deliveryCharges;

        let cartItemsHtml = '';
        cart.forEach(item => {
            cartItemsHtml += `
                <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-details">
                <h3>${item.name}</h3>
                <div class="product-brand">${item.brand}</div>
                ${item.color ? `<p>Color: ${item.color}</p>` : ""}
                ${item.size ? `<p>Size: ${item.size}</p>` : ""}
                <p>Quantity: ${item.quantity}</p>
                <p> Price: PKR ${item.price * item.quantity}</p>
                </div>
                </div>
                `
        })

        orderSteps.innerHTML = `
            <div class="order-form">
            <h2>Step 2 : Order Summary</h2>
            <div class="address-section">
            <h3>Delivery Address</h3>
            <p><strong>${currentUser.name}</strong></p>
            <p>${currentUser.phone}</p>
            <p>${currentUser.address}</p>
            </div>
            
            <h3>Order Items</h3>
            ${cartItemsHtml}
            
            <div class="cart-summary">
            <div class="summary-row">
            <span> Items Total:</span>
            <span> PKR${cartTotal}</span>
            </div>
            <div class="summary-row">
            <span> Delivery Charges:</span>
            <span> ${deliveryCharges === 0 ? "FREE" : "PKR" + deliveryCharges}</span>
            </div>
            <div class="summary-divider"></div>
            <div class="summary-row summary-total">
            <span> Total Amount:</span>
            <span> PKR${finalTotal}</span>
            </div>
            </div>
            
            <button class="btn-primary" onclick="proceedToPayment()">Proceed to Payment</button>
            </div>
            `;
    } else if (currentOrderSteps === 3) {
        orderSteps.innerHTML = `
            <div class="order-form">
            <h2>Step 3:Payment</h2>
            <div class="payment-options">
            <div class="payment-option">
            <input type="radio" id="easypaisa" name="payment" value="easypaisa">
            <label for="easypaisa">Easypaisa Payment</label>
            </div>
             <div class="payment-option">
            <input type="radio" id="card" name="payment" value="card">
            <label for="card">Credit/Debit card</label>
            </div>
             <div class="payment-option">
            <input type="radio" id="cod" name="payment" value="cod">
            <label for="cod">Cash on Delivery</label>
            </div>
            </div>
            <button class="btn-primary" onclick="placeOrder()">Place Order</button>
            </div>`
    }
}

function saveOrderDetails() {
    const name = document.getElementById("orderName").value.trim()
    const phone = document.getElementById("orderPhone").value.trim()
    const address = document.getElementById("orderAddress").value.trim()

    if (!name || !phone || !address) {
        alert("Please fill all required fields")
        return;
    }

    currentUser.name = name;
    currentUser.phone = phone;
    currentUser.address = address;
    saveUserData();

    currentOrderSteps = 2;
    renderOrderSteps()
}


function proceedToPayment() {
    currentOrderSteps = 3;
    renderOrderSteps()
}

function placeOrder() {
    const paymentMethod = document.querySelector('input[name="payment"]:checked')?.value

    if (!paymentMethod) {
        alert("please select a payment method.")

        return;
    }

    const orderId = "ORD" + Date.now();
    const orderDate = new Date()
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 7)

    const order = {
        id: orderId,
        items: [...cart],
        total: cart.reduce((total, item) => total + (item.price * item.quantity), 0),
        deliveryCharges: cart.reduce((total, item) => total + (item.price * item.quantity), 0) > 500 ? 0 : 50,
        paymentMethod: paymentMethod,
        orderDate: orderDate,
        deliveryDate: deliveryDate,
        status: "confirmed",
        address: currentUser.address,
        phone: currentUser.phone,
        name: currentUser.name
    };

    orders.push(order)
    saveOrdersData()

    cart = []
    updateCartCount();
    saveCartData();

    document.getElementById("orderSteps").innerHTML = `
    <div class="order-success">
    <h1>🎉Order Placed Successfully!</h1>
    <p>Your Order ID is :<strong>${orderId}</strong></p>
    <p>Expected delivery: ${deliveryDate.toLocaleDateString()}</p>
    <button class="btn-primary" onclick="showpage('orders')">View My Orders</button>
    <button class="btn-secondary" onclick="showpage('home')">Continue Shopping</button>
    </div>
    `;
}

function renderOrders() {
    const ordersList = document.getElementById("ordersList")

    if (orders.length === 0) {
        ordersList.innerHTML = `<p>No orders found. <a href="#" onclick="showpage('home')"> Start Shopping</a></p>`;
        return;
    }

    ordersList.innerHTML = '';

    const sortOrders = [...orders].sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate))

    sortOrders.forEach(order => {
        const currentDate = new Date();
        const isDelivered = currentDate > order.deliveryDate;
        const orderStatus = getOrderStatus(order);

        const orderDiv = document.createElement("div")
        orderDiv.className = "order-card";

        let orderItemsHtml = "";
        order.items.forEach(item => {
            orderItemsHtml += `
        <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-details">
        <h3>${item.name}</h3>
        <div class="product-brand">${item.brand}</div>
         ${item.color ? `<p>Color: ${item.color}</p>` : ""}
                ${item.size ? `<p>Size: ${item.size}</p>` : ""}
                <p>Quantity: ${item.quantity}</p>
                <p> Price: PKR ${item.price * item.quantity}</p>
                </div>
                </div>
                `;
        })

        // Generate tracking timeline HTML
        const trackingTimelineHtml = generateTrackingTimeline(order);

        orderDiv.innerHTML = `
<div class="order-header" onclick="toggleOrderDetails('${order.id}')">
<div class="order-summary">
<h3>Order ID: ${order.id}</h3>
<span class="status-badge ${orderStatus.class}">
${orderStatus.text}
</span>
</div>
<div class="order-meta">
<p><strong>Order Date:</strong> ${order.orderDate.toLocaleDateString()}</p>
<p><strong>Total:</strong> PKR ${order.total + order.deliveryCharges}</p>
<p><strong>Items:</strong> ${order.items.length} item${order.items.length > 1 ? "s" : ""}</p>
</div>
<div class="dropdown-arrow">
<span class="arrow-icon">🔻</span>
</div>
</div>

<div class="order-details" id="details-${order.id}" style="display: none;">
<div class="order-info">
<p><strong>Delivery Date:</strong> ${order.deliveryDate.toLocaleDateString()}</p>
<p><strong>Payment Method:</strong> ${order.paymentMethod.toUpperCase()}</p>

<div class="address-section">
<h4>Delivery Address:</h4>
<p>${order.name}</p>
<p>${order.phone}</p>
<p>${order.address}</p>
</div>

<!-- Track My Order Button -->
<div class="track-order-section">
<button class="track-order-btn" onclick="showTrackingDetails('${order.id}', event)">
    📦 Track My Order
</button>

<!-- Tracking Details (Initially Hidden) -->
<div class="tracking-details" id="tracking-${order.id}" style="display: none;">
    <div class="tracking-header">
        <h4>Order Tracking</h4>
        <span class="tracking-status ${orderStatus.class}">${orderStatus.text}</span>
    </div>
    
    <!-- Progress Bar -->
    <div class="tracking-progress">
        <div class="progress-bar">
            <div class="progress-fill" style="width: ${orderStatus.progress}%"></div>
        </div>
        <div class="progress-labels">
            <span>Ordered</span>
            <span>Confirmed</span>
            <span>Shipped</span>
            <span>Delivered</span>
        </div>
    </div>
    
    <!-- Tracking Timeline -->
    <div class="tracking-timeline">
        <h5>Tracking History</h5>
        ${trackingTimelineHtml}
    </div>
    
    <!-- Shipping Information -->
    <div class="shipping-info">
        <div class="shipping-detail">
            <strong>Tracking Number:</strong>
            <span>${order.trackingNumber || 'TRK' + order.id.slice(-8)}</span>
        </div>
        <div class="shipping-detail">
            <strong>Carrier:</strong>
            <span>${order.carrier || 'Standard Delivery'}</span>
        </div>
        <div class="shipping-detail">
            <strong>Estimated Delivery:</strong>
            <span>${order.deliveryDate.toLocaleDateString()}</span>
        </div>
    </div>
</div>
</div>

<h4>Order Items:</h4>
${orderItemsHtml}

<div class="cart-summary">
<div class="summary-row">
<span>Items Total:</span>
<span>PKR ${order.total}</span>
</div>
<div class="summary-row">
<span>Delivery Charges:</span>
<span>${order.deliveryCharges === 0 ? "FREE" : 'PKR ' + order.deliveryCharges}</span>
</div>
<div class="summary-divider"></div>
<div class="summary-row  summary-total">
<span>Total Paid:</span>
<span>PKR ${order.total + order.deliveryCharges}</span>
</div>
</div>
</div>
</div>
`;
        ordersList.appendChild(orderDiv)
    });
}

// Helper function to determine order status
function getOrderStatus(order) {
    const currentDate = new Date();
    const orderDate = new Date(order.orderDate);
    const deliveryDate = new Date(order.deliveryDate);
    const timeDiff = currentDate - orderDate;
    const daysDiff = timeDiff / (1000 * 3600 * 24);
    
    if (currentDate > deliveryDate) {
        return { class: "delivered", text: "Delivered", progress: 100 };
    } else if (daysDiff > 2) {
        return { class: "shipped", text: "Shipped", progress: 75 };
    } else if (daysDiff > 1) {
        return { class: "confirmed", text: "Confirmed", progress: 50 };
    } else {
        return { class: "pending", text: "Processing", progress: 25 };
    }
}

// Generate tracking timeline HTML
function generateTrackingTimeline(order) {
    const statusConfig = {
        'pending': { date: order.orderDate, text: 'Order Placed', description: 'Your order has been received' },
        'confirmed': { date: new Date(order.orderDate.getTime() + 24 * 60 * 60 * 1000), text: 'Order Confirmed', description: 'Payment verified and order confirmed' },
        'shipped': { date: new Date(order.orderDate.getTime() + 2 * 24 * 60 * 60 * 1000), text: 'Shipped', description: 'Package has been handed over to carrier' },
        'delivered': { date: order.deliveryDate, text: 'Delivered', description: 'Package has been delivered' }
    };
    
    const currentStatus = getOrderStatus(order);
    const timeline = [];
    
    // Add timeline items based on current status
    if (currentStatus.progress >= 25) timeline.push(statusConfig.pending);
    if (currentStatus.progress >= 50) timeline.push(statusConfig.confirmed);
    if (currentStatus.progress >= 75) timeline.push(statusConfig.shipped);
    if (currentStatus.progress >= 100) timeline.push(statusConfig.delivered);
    
    return timeline.map(item => `
        <div class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-content">
                <div class="timeline-date">${item.date.toLocaleDateString()}</div>
                <div class="timeline-title">${item.text}</div>
                <div class="timeline-desc">${item.description}</div>
            </div>
        </div>
    `).join('');
}

// Function to show tracking details
function showTrackingDetails(orderId, event) {
    event.stopPropagation(); // Prevent triggering order details toggle
    
    const trackingElement = document.getElementById(`tracking-${orderId}`);
    const isVisible = trackingElement.style.display === 'block';
    
    // Toggle visibility
    trackingElement.style.display = isVisible ? 'none' : 'block';
    
    // Update button text
    const button = event.target;
    button.textContent = isVisible ? '📦 Track My Order' : '📦 Hide Tracking';
}

// Function to toggle order details (your existing function)
function toggleOrderDetails(orderId) {
    const detailsElement = document.getElementById(`details-${orderId}`);
    const isVisible = detailsElement.style.display === 'block';
    
    detailsElement.style.display = isVisible ? 'none' : 'block';
    
    // Hide tracking details when collapsing order details
    if (isVisible) {
        const trackingElement = document.getElementById(`tracking-${orderId}`);
        if (trackingElement) {
            trackingElement.style.display = 'none';
            // Reset button text
            const button = trackingElement.previousElementSibling;
            if (button && button.classList.contains('track-order-btn')) {
                button.textContent = '📦 Track My Order';
            }
        }
    }
}

function toggleOrderDetails(orderId) {
    const detailsDiv = document.getElementById(`details-${orderId}`)
    const arrowIcon = detailsDiv.previousElementSibling.querySelector(".arrow-icon")

    if (detailsDiv.style.display === "none") {
        detailsDiv.style.display = "block";
        arrowIcon.style.transform = "rotate(180deg)"
    } else {
        detailsDiv.style.display = "none";
        arrowIcon.style.transform = "rotate(0deg)"
    }
}


function saveOrdersData() {
     localStorage.setItem("ordersData", JSON.stringify(orders))
}

function saveUserData() {
    localStorage.setItem("userData", JSON.stringify(currentUser))
}


function loaduserAccountPage() {
    document.getElementById("userName").value = currentUser.name || "";
    document.getElementById("userEmail").value = currentUser.email || "";
    document.getElementById("userPhone").value = currentUser.phone || "";
    document.getElementById("userAddress").value = currentUser.address || "";
}


function saveUserInfo() {
    currentUser.name = document.getElementById("userName").value.trim()
    currentUser.email = document.getElementById("userEmail").value.trim()
    currentUser.phone = document.getElementById("userPhone").value.trim()
    currentUser.address = document.getElementById("userAddress").value.trim()

    saveUserData()
    alert("Information saved successfully!")
}

function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartCount();
    saveCartData();
    renderCart();
}

function proceedToCheckout() {
    currentOrderSteps = 1;
    showpage('orders');
}

function updateCartCount() {
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0)
    document.getElementById("cartCount").textContent = cartCount
}

function saveCartData() {
   localStorage.setItem("cartData", JSON.stringify(cart))
}

function saveRecentlyViewed() {
    localStorage.setItem("recentlyViewed", JSON.stringify(recentlyViewed))
}

function loadUserData() {
    const stored = localStorage.getItem("userData")
    if (stored) {
        currentUser = JSON.parse(stored)
    }
}
function loadCartData() {
   const cartData = localStorage.getItem("cartData");
    if (cartData) {
        cart = JSON.parse(cartData);
    }
}
function loadOrderstData() {
     const ordersData = localStorage.getItem("ordersData");
    if (ordersData) {
        orders = JSON.parse(ordersData);
    }
}
function loadRecentlyViewed() {
  const recentlyViewedData = localStorage.getItem("recentlyViewedData")
  if (recentlyViewedData) {
    recentlyViewed = JSON.parse(recentlyViewedData)
  }
}
