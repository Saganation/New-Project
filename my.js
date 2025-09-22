// Wait for DOM to fully load before running script
document.addEventListener('DOMContentLoaded', function() {
    // Shopping cart functionality
    let cartCount = 0;
    const cartCountDisplay = document.querySelector('.cart-count');
    const addToCartButtons = document.querySelectorAll('.product-btn');
    
    // Product data - in a real app, this would come from a database
    const products = [
        {
            id: 1,
            name: "Cozy Cloud Slippers",
            price: 39.99,
            image: "/api/placeholder/300/200"
        },
        {
            id: 2,
            name: "Fleece Moccasins",
            price: 44.99,
            image: "/api/placeholder/300/200"
        },
        {
            id: 3,
            name: "Thermal House Slippers",
            price: 34.99,
            image: "/api/placeholder/300/200"
        },
        {
            id: 4,
            name: "Luxury Shearling Slides",
            price: 59.99,
            image: "/api/placeholder/300/200"
        }
    ];
    
    // Cart array to store selected items
    let cart = [];
    
    // Add event listeners to all "Add to Cart" buttons
    addToCartButtons.forEach((button, index) => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            addToCart(index);
            showNotification(`Added ${products[index].name} to cart!`);
        });
    });
    
    // Function to add product to cart
    function addToCart(productIndex) {
        const product = products[productIndex];
        
        // Check if product already exists in cart
        const existingProductIndex = cart.findIndex(item => item.id === product.id);
        
        if (existingProductIndex >= 0) {
            // Product exists, increase quantity
            cart[existingProductIndex].quantity += 1;
        } else {
            // New product, add to cart
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                quantity: 1,
                image: product.image
            });
        }
        
        // Update cart count and save cart to localStorage
        updateCartCount();
        saveCart();
    }
    
    // Update the cart count display
    function updateCartCount() {
        cartCount = cart.reduce((total, item) => total + item.quantity, 0);
        cartCountDisplay.textContent = cartCount;
        
        // Animate the cart icon
        cartCountDisplay.classList.add('pulse');
        setTimeout(() => {
            cartCountDisplay.classList.remove('pulse');
        }, 300);
    }
    
    // Save cart to localStorage
    function saveCart() {
        localStorage.setItem('shoppingCart', JSON.stringify(cart));
    }
    
    // Load cart from localStorage
    function loadCart() {
        const savedCart = localStorage.getItem('shoppingCart');
        if (savedCart) {
            cart = JSON.parse(savedCart);
            updateCartCount();
        }
    }
    
    // Load cart on page load
    loadCart();
    
    // Create and show notification
    function showNotification(message) {
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Trigger animation
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
    
    // Mini cart preview
    const cartIcon = document.querySelector('.cart-icon');
    cartIcon.addEventListener('click', function(e) {
        e.preventDefault();
        toggleMiniCart();
    });
    
    // Create mini cart element
    function createMiniCart() {
        // Check if mini cart already exists
        let miniCart = document.querySelector('.mini-cart');
        if (miniCart) {
            document.body.removeChild(miniCart);
        }
        
        miniCart = document.createElement('div');
        miniCart.className = 'mini-cart';
        
        // Create header
        const header = document.createElement('div');
        header.className = 'mini-cart-header';
        header.innerHTML = `
            <h3>Your Cart (${cartCount} items)</h3>
            <button class="close-cart">×</button>
        `;
        miniCart.appendChild(header);
        
        // Create items container
        const itemsContainer = document.createElement('div');
        itemsContainer.className = 'mini-cart-items';
        
        if (cart.length === 0) {
            // Empty cart message
            itemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        } else {
            // Add each item to the cart
            cart.forEach(item => {
                const cartItem = document.createElement('div');
                cartItem.className = 'mini-cart-item';
                cartItem.innerHTML = `
                    <img src="${item.image}" alt="${item.name}">
                    <div class="item-details">
                        <h4>${item.name}</h4>
                        <div class="item-quantity">
                            <button class="quantity-btn minus" data-id="${item.id}">-</button>
                            <span>${item.quantity}</span>
                            <button class="quantity-btn plus" data-id="${item.id}">+</button>
                        </div>
                        <p class="item-price">$${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                    <button class="remove-item" data-id="${item.id}">×</button>
                `;
                itemsContainer.appendChild(cartItem);
            });
        }
        
        miniCart.appendChild(itemsContainer);
        
        // Create footer with total and checkout button
        const footer = document.createElement('div');
        footer.className = 'mini-cart-footer';
        
        // Calculate total
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        footer.innerHTML = `
            <div class="cart-total">
                <span>Total:</span>
                <span>$${total.toFixed(2)}</span>
            </div>
            <button class="checkout-btn" ${cart.length === 0 ? 'disabled' : ''}>Checkout</button>
        `;
        
        miniCart.appendChild(footer);
        
        // Add mini cart to the DOM
        document.body.appendChild(miniCart);
        
        // Add event listeners for mini cart functionality
        document.querySelector('.close-cart').addEventListener('click', toggleMiniCart);
        
        // Add event listeners for quantity buttons
        const minusButtons = document.querySelectorAll('.quantity-btn.minus');
        const plusButtons = document.querySelectorAll('.quantity-btn.plus');
        const removeButtons = document.querySelectorAll('.remove-item');
        
        minusButtons.forEach(button => {
            button.addEventListener('click', function() {
                updateQuantity(parseInt(this.dataset.id), -1);
            });
        });
        
        plusButtons.forEach(button => {
            button.addEventListener('click', function() {
                updateQuantity(parseInt(this.dataset.id), 1);
            });
        });
        
        removeButtons.forEach(button => {
            button.addEventListener('click', function() {
                removeItem(parseInt(this.dataset.id));
            });
        });
        
        // Add checkout button functionality
        document.querySelector('.checkout-btn').addEventListener('click', function() {
            if (cart.length > 0) {
                showNotification('Proceeding to checkout...');
                // In a real app, this would redirect to a checkout page
            }
        });
    }
    
    // Toggle mini cart visibility
    function toggleMiniCart() {
        let miniCart = document.querySelector('.mini-cart');
        
        if (miniCart) {
            // Mini cart exists, so close it
            miniCart.classList.remove('open');
            setTimeout(() => {
                document.body.removeChild(miniCart);
            }, 300);
        } else {
            // Create and open mini cart
            createMiniCart();
            setTimeout(() => {
                document.querySelector('.mini-cart').classList.add('open');
            }, 10);
        }
    }
    
    // Update item quantity in cart
    function updateQuantity(productId, change) {
        const productIndex = cart.findIndex(item => item.id === productId);
        
        if (productIndex >= 0) {
            cart[productIndex].quantity += change;
            
            // Remove item if quantity is 0
            if (cart[productIndex].quantity <= 0) {
                cart.splice(productIndex, 1);
            }
            
            // Update cart display
            updateCartCount();
            saveCart();
            createMiniCart();
            document.querySelector('.mini-cart').classList.add('open');
        }
    }
    
    // Remove item from cart
    function removeItem(productId) {
        const productIndex = cart.findIndex(item => item.id === productId);
        
        if (productIndex >= 0) {
            const removedItem = cart[productIndex];
            cart.splice(productIndex, 1);
            
            // Update cart display
            updateCartCount();
            saveCart();
            createMiniCart();
            document.querySelector('.mini-cart').classList.add('open');
            
            showNotification(`Removed ${removedItem.name} from cart`);
        }
    }
    
    // Image slider for featured products (optional enhancement)
    let currentSlide = 0;
    const categoryItems = document.querySelectorAll('.category');
    
    categoryItems.forEach(item => {
        item.addEventListener('click', function() {
            const category = this.textContent;
            showNotification(`Browsing ${category}`);
            // In a real app, this would filter products by category
        });
    });
    
    // Add some CSS animations for the cart notification
    const style = document.createElement('style');
    style.textContent = `
        .notification {
            position: fixed;
            bottom: 20px;
            right: 20px;
            background-color: var(--primary);
            color: white;
            padding: 12px 20px;
            border-radius: 5px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
            transform: translateY(100px);
            opacity: 0;
            transition: transform 0.3s, opacity 0.3s;
            z-index: 1000;
        }
        
        .notification.show {
            transform: translateY(0);
            opacity: 1;
        }
        
        .pulse {
            animation: pulse 0.3s ease-in-out;
        }
        
        @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.3); }
            100% { transform: scale(1); }
        }
        
        .mini-cart {
            position: fixed;
            top: 0;
            right: 0;
            width: 350px;
            height: 100%;
            background-color: white;
            box-shadow: -5px 0 15px rgba(0, 0, 0, 0.1);
            padding: 20px;
            z-index: 1000;
            transform: translateX(100%);
            transition: transform 0.3s ease-in-out;
            display: flex;
            flex-direction: column;
        }
        
        .mini-cart.open {
            transform: translateX(0);
        }
        
        .mini-cart-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 1px solid #eee;
        }
        
        .mini-cart-header h3 {
            margin: 0;
            color: var(--primary);
        }
        
        .close-cart {
            background: none;
            border: none;
            font-size: 24px;
            cursor: pointer;
            color: var(--dark);
        }
        
        .mini-cart-items {
            flex: 1;
            overflow-y: auto;
        }
        
        .mini-cart-item {
            display: flex;
            margin-bottom: 15px;
            padding-bottom: 15px;
            border-bottom: 1px solid #eee;
            position: relative;
        }
        
        .mini-cart-item img {
            width: 70px;
            height: 70px;
            object-fit: cover;
            margin-right: 15px;
            border-radius: 5px;
        }
        
        .item-details {
            flex: 1;
        }
        
        .item-details h4 {
            margin: 0 0 8px;
            font-size: 16px;
        }
        
        .item-quantity {
            display: flex;
            align-items: center;
            margin-bottom: 8px;
        }
        
        .quantity-btn {
            width: 25px;
            height: 25px;
            background-color: #eee;
            border: none;
            border-radius: 50%;
            font-size: 14px;
            cursor: pointer;
            display: flex;
            justify-content: center;
            align-items: center;
        }
        
        .item-quantity span {
            margin: 0 10px;
        }
        
        .item-price {
            font-weight: bold;
            color: var(--primary);
        }
        
        .remove-item {
            position: absolute;
            top: 0;
            right: 0;
            background: none;
            border: none;
            font-size: 18px;
            cursor: pointer;
            color: #999;
        }
        
        .remove-item:hover {
            color: #ff4d4d;
        }
        
        .empty-cart {
            text-align: center;
            color: #999;
            margin: 30px 0;
        }
        
        .mini-cart-footer {
            margin-top: 20px;
            padding-top: 15px;
            border-top: 1px solid #eee;
        }
        
        .cart-total {
            display: flex;
            justify-content: space-between;
            font-weight: bold;
            font-size: 18px;
            margin-bottom: 15px;
        }
        
        .checkout-btn {
            width: 100%;
            padding: 12px;
            background-color: var(--secondary);
            color: white;
            border: none;
            border-radius: 5px;
            font-weight: bold;
            cursor: pointer;
            transition: background-color 0.3s;
        }
        
        .checkout-btn:hover {
            background-color: #e89b1c;
        }
        
        .checkout-btn:disabled {
            background-color: #ccc;
            cursor: not-allowed;
        }
    `;
    
    document.head.appendChild(style);
});