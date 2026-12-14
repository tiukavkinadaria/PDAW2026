const form = document.querySelector(".form-card");

if (form) {
    let selectedList = "collection";
    let selectedRating = 0;
    const editParam = new URLSearchParams(window.location.search).get("edit");
    const editingIndex = editParam !== null ? Number(editParam) : null;
    let editingBook = null;

    if (editingIndex !== null && Number.isInteger(editingIndex)) {
        const books = JSON.parse(localStorage.getItem("books")) || [];
        editingBook = books[editingIndex];

        if (editingBook) {
            selectedList = editingBook.list || "collection";
            selectedRating = Number(editingBook.rating) || 0;
            document.getElementById("title").value = editingBook.title || "";
            document.getElementById("creator").value = editingBook.creator || "";
            document.getElementById("notes").value = editingBook.notes || "";

            const formTitle = document.getElementById("form-title");
            const formLead = document.getElementById("form-lead");
            const submitButton = form.querySelector('button[type="submit"]');
            if (formTitle) formTitle.textContent = "Edit item";
            if (formLead) formLead.textContent = "Update the details for this item.";
            if (submitButton) submitButton.textContent = "Save changes";
        }
    }

    const addToButtons = document.querySelectorAll("#add-to-chips .chip");
    addToButtons.forEach(function (button) {
        const isSelected = button.dataset.list === selectedList;
        button.classList.toggle("on", isSelected);
        button.setAttribute("aria-pressed", isSelected ? "true" : "false");
        button.addEventListener("click", function () {
            addToButtons.forEach(function (item) {
                item.classList.remove("on");
                item.setAttribute("aria-pressed", "false");
            });
            button.classList.add("on");
            button.setAttribute("aria-pressed", "true");
            selectedList = button.dataset.list;
        });
    });

    const ratingButtons = document.querySelectorAll("#rating-stars button");
    ratingButtons.forEach(function (button) {
        button.classList.toggle("off", Number(button.dataset.rating) > selectedRating);
        button.addEventListener("click", function () {
            selectedRating = Number(button.dataset.rating);
            ratingButtons.forEach(function (item) {
                item.classList.toggle("off", Number(item.dataset.rating) > selectedRating);
            });
        });
    });

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const title = document.getElementById("title").value.trim();
        const creator = document.getElementById("creator").value.trim();
        const notes = document.getElementById("notes").value.trim();

        if (!title) {
            document.getElementById("title").focus();
            return;
        }

        const book = {
            title: title,
            creator: creator,
            notes: notes,
            list: selectedList,
            rating: selectedRating,
            favorite: editingBook ? editingBook.favorite : false
        };

        let books = JSON.parse(localStorage.getItem("books")) || [];

        if (editingBook && editingIndex !== null) {
            books[editingIndex] = book;
        } else {
            books.push(book);
        }

        localStorage.setItem("books", JSON.stringify(books));

        window.location.href = selectedList === "wishlist" ? "wishlist.html" : "index.html";
    });
}

const booksContainer = document.getElementById("books-container");

if (booksContainer) {

    const books = JSON.parse(localStorage.getItem("books")) || [];
    const collectionBooks = books
        .map(function (book, index) {
            return { book: book, index: index };
        })
        .filter(function (item) {
            return (item.book.list || "collection") === "collection";
        });
    const wishlistCount = document.getElementById("wishlist-count");

    const collectionCount = document.getElementById("collection-count");
    const favoritesCount = document.getElementById("favorites-count");
    const emptyText = document.getElementById("empty-text");
    const emptyState = document.getElementById("empty-state");

    if (collectionCount) {
        collectionCount.textContent = collectionBooks.length;
    }

    if (wishlistCount) {
        wishlistCount.textContent = books.filter(function (book) {
            return book.list === "wishlist";
        }).length;
    }

    if (favoritesCount) {
        favoritesCount.textContent = books.filter(function (book) {
            return book.favorite;
        }).length;
    }

    if (collectionBooks.length > 0) {

        if (emptyText) {
            emptyText.style.display = "none";
        }

        if (emptyState) {
            emptyState.style.display = "none";
        }

    }

    collectionBooks.forEach(function (item) {
        const book = item.book;
        const index = item.index;

        const card = document.createElement("div");

        card.classList.add("book-card");

        card.innerHTML = `
            <button class="delete-btn">×</button>

            <div class="cover"></div>

            <h3>${book.title}</h3>

            <p class="author">${book.creator}</p>
            <p class="rating" aria-label="${book.rating || 0} out of 5 stars">${book.rating ? "★".repeat(book.rating) : ""}</p>

            <div class="card-actions">
                <button class="edit-btn" type="button">Edit</button>
                <button class="fav-btn">
                    <img src="${book.favorite ? 'imgs/cat-heart.svg' : 'imgs/cat-outline.svg'}" alt="Favorite">
                </button>
            </div>
        `;

        card.querySelector(".edit-btn").addEventListener("click", function () {
            window.location.href = `add.html?edit=${index}`;
        });

        const deleteBtn = card.querySelector(".delete-btn");

        deleteBtn.addEventListener("click", function () {

            let books = JSON.parse(localStorage.getItem("books")) || [];

            books.splice(index, 1);

            localStorage.setItem("books", JSON.stringify(books));

            location.reload();

        });

        const favBtn = card.querySelector(".fav-btn");

        favBtn.addEventListener("click", function () {

            let books = JSON.parse(localStorage.getItem("books")) || [];

            books[index].favorite = !books[index].favorite;

            localStorage.setItem("books", JSON.stringify(books));

            location.reload();

        });

        booksContainer.appendChild(card);

    });

}

const wishlistContainer = document.getElementById("wishlist-books-container");

if (wishlistContainer) {
    const books = JSON.parse(localStorage.getItem("books")) || [];
    const wishlistBooks = books
        .map(function (book, index) {
            return { book: book, index: index };
        })
        .filter(function (item) {
            return item.book.list === "wishlist";
        });

    if (wishlistBooks.length > 0) {
        const cat = document.getElementById("wishlist-cat");
        const shelf = document.getElementById("wishlist-shelf");

        if (cat) {
            cat.style.display = "none";
        }

        if (shelf) {
            shelf.style.display = "none";
        }
    }

    wishlistBooks.forEach(function (item) {
        const book = item.book;
        const originalIndex = item.index;
        const card = document.createElement("div");

        card.classList.add("book-card");
        card.innerHTML = `
            <button class="delete-btn" type="button" aria-label="Delete wishlist item">×</button>
            <div class="cover"></div>
            <h3>${book.title}</h3>
            <p class="author">${book.creator}</p>
            <p class="rating" aria-label="${book.rating || 0} out of 5 stars">${book.rating ? "★".repeat(book.rating) : ""}</p>
            <div class="card-actions">
                <button class="edit-btn" type="button">Edit</button>
                <button class="wishlist-to-collection" type="button">Add to collection</button>
            </div>
        `;

        card.querySelector(".edit-btn").addEventListener("click", function () {
            window.location.href = `add.html?edit=${originalIndex}`;
        });

        card.querySelector(".delete-btn").addEventListener("click", function () {
            const allBooks = JSON.parse(localStorage.getItem("books")) || [];
            allBooks.splice(originalIndex, 1);
            localStorage.setItem("books", JSON.stringify(allBooks));
            location.reload();
        });

        card.querySelector(".wishlist-to-collection").addEventListener("click", function () {
            const allBooks = JSON.parse(localStorage.getItem("books")) || [];
            allBooks[originalIndex].list = "collection";
            localStorage.setItem("books", JSON.stringify(allBooks));
            window.location.href = "index.html";
        });

        wishlistContainer.appendChild(card);
    });
}

const favContainer = document.getElementById("fav-books-container");

if (favContainer) {

    const books = JSON.parse(localStorage.getItem("books")) || [];

    const favoriteBooks = books
        .map(function (book, index) {
            return { book: book, index: index };
        })
        .filter(function (item) {
            return item.book.favorite;
        });

    const cat = document.getElementById("lyin-img");
    const text = document.getElementById("fav-empty-text");
    const shelf = document.getElementById("fav-shelf");

    if (favoriteBooks.length > 0) {

        if (cat) {
            cat.style.display = "none";
        }

        if (text) {
            text.style.display = "none";
        }

        if (shelf) {
            shelf.style.display = "none";
        }

    }

    favoriteBooks.forEach(function (item) {
        const book = item.book;
        const originalIndex = item.index;

        const card = document.createElement("div");

        card.classList.add("book-card");

        card.innerHTML = `
            <button class="delete-btn" type="button" aria-label="Remove from favorites">×</button>

            <div class="cover"></div>

            <h3>${book.title}</h3>

            <p class="author">${book.creator}</p>

            <div class="card-actions">
                <button class="edit-btn" type="button">Edit</button>
                <button class="fav-btn" type="button" aria-label="Remove from favorites">
                    <img src="imgs/cat-heart.svg" alt="">
                </button>
            </div>
        `;

        card.querySelector(".edit-btn").addEventListener("click", function () {
            window.location.href = `add.html?edit=${originalIndex}`;
        });

        const removeFromFavorites = function () {
            const allBooks = JSON.parse(localStorage.getItem("books")) || [];

            allBooks[originalIndex].favorite = false;
            localStorage.setItem("books", JSON.stringify(allBooks));
            location.reload();
        };

        card.querySelector(".delete-btn").addEventListener("click", removeFromFavorites);
        card.querySelector(".fav-btn").addEventListener("click", removeFromFavorites);

        favContainer.appendChild(card);

    });

}