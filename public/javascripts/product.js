const button = document.querySelector("#add-to-cart");

button.addEventListener("click", () => {

    const id = button.dataset.id;

    window.location.href = `/cart/add/${id}`;

});