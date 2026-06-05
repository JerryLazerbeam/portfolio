const cartButton = document.querySelector("#cart-button");
const miniCart = document.querySelector("#mini-cart");

cartButton.addEventListener("click", (event) => {

    event.preventDefault();

    miniCart.classList.toggle("open");

});