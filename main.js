'use strict';

//gebruiker bewaarde recepten
let savedRecipes = [];
let recipesLoaded = false;
let favoriteRecipes = [];

const options = document.querySelectorAll(".option");
const inputField = document.getElementById("searchBox");
const searchBtn = document.getElementById("searchBtn");
const displayResult = document.getElementById("receptContainer");
const errorMsg = document.getElementById("errorMsg");

const dialog = document.getElementById("receptDialog");
const dialogContent = document.getElementById("dialogContent");
const closeBtn = document.getElementById("closeBtn");

const favoContainer = document.getElementById("favoriteContainer");

// favoriete recepten meteen laden bij start
const savedFavo = localStorage.getItem("favoriteRecipes");
if (savedFavo) {
    favoriteRecipes = JSON.parse(savedFavo)
}

//Data laden met try/catch
async function loadRecipes() {

    try {
        const res = await fetch("./cake-recipes.json");
        if (!res.ok) throw new Error(`status: ${res.status}`);
        savedRecipes = await res.json();

        recipesLoaded = true;
        console.log("Recipes loaded: ", savedRecipes);

    } catch (err) {
        console.error("error, Error, ERROR",  err);
        showError("Can't load recipes, please try again later", errorMsg);
    }
}

loadRecipes();

//Sla de gekozen optie en recepten op.
let chosenOption = "";

//Search button goes in action...
if (searchBtn) {
    searchBtn.addEventListener("click", () => {
        if (!recipesLoaded) {
            showError("Recipes are still loading, please wait...", errorMsg);
            return;
        }
        
        if (!validateUserRequest( chosenOption, inputField)) return;

        localStorage.setItem("option", chosenOption);
        localStorage.setItem("searchBox", inputField.value.trim());

        afterValidate();

});
}

options.forEach(c =>
    c.addEventListener("click", () => {
    chosenOption = c.value;
}));


function validateUserRequest(chosenOption, inputField) {
    const userInput = inputField.value.trim();

    //Reset error melding
    errorMsg.textContent = "";
    errorMsg.style.display = "none";

    //Simpele errorMelding
    if (!userInput || !chosenOption) {
        showError("Please select all options", errorMsg);
        return false;
    }

    return true;
}

//Show Error functie leven geven!
    function showError(message, errorMsg) {
        errorMsg.textContent = message;
        errorMsg.style.display = "block";
    }

//voor de auteurs, recepten en ingredienten gaan we nu functies maken

function getAuthors(recept) {
    const authors = [];
    
    recept.forEach(r => {
        const author = r.author || r.Author
        if (author && !authors.includes(author)){
            authors.push(author);
        }
    });

    return authors;
}

// receptnamen met object destructuring
function showRecipeByName(recept) {
    if (!recept || recept.length === 0) return [];

    return recept.map(({ Name }) => Name);
}

// recepten zoeken van een auteur
function byTheCheff(recept, author) {
    const lower = author.toLowerCase();
    return recept.filter(r => {
        const auth = (r.Author || "").toLowerCase();
        return auth.includes(lower);
    });
}

//recepten zoeken die een ingredient bevatten
function ingredientWith(recept, ingredients) {
    const lower = ingredients.toLowerCase();

    return recept.filter(r => {
        const ingList = r.Ingredients;
        return Array.isArray(ingList) &&
        ingList.some(i => i.toLowerCase().includes(lower))
    });
}

//recepten zoeken op naam...
function getRecipeByName(recept, name){
    const search = name.toLowerCase().trim();

    return recept.filter(r => {
        const recipeName = (r.Name || "").toLowerCase().trim();
        
        return recipeName.includes(search);
    });
}

// ingredienten van een receptenlijst
function toonIngredienten(recept) {
    return recept.reduce((acc, r) => {
        const ingList = r.Ingredients;

        if(Array.isArray(ingList)) return acc.concat(ingList);
        return acc;
    }, []);
}

// Kaart renderen
function renderRecipeCard(recipe) {
    const card = document.createElement("div");
    card.classList.add("recipeCard");


// Afbeelding
    const img = document.createElement("img");
    img.src = "./assets/foto/allCakes.jpg";
    img.alt = recipe.Name;
    img.classList.add("recipeImg");

// favorite hartje
    const heart = document.createElement("img");
    heart.classList.add("heartIcon");

    heart.src = favoriteRecipes.some(
        r => r.Name === recipe.Name)
    ? "./assets/icons/favorite2.png"
    : "./assets/icons/favorite1.png";

    heart.addEventListener("click", () => {
        toggleFavorite(recipe, heart);
    });

    // recept title
    const title = document.createElement("h3");
    title.textContent = recipe.Name;

    //Readmore BTN
    const readMoreBtn = document.createElement("button");
    readMoreBtn.textContent = "Read More";
    readMoreBtn.classList.add("readMoreBtn");
    readMoreBtn.addEventListener(
        "click", () => openDialog(recipe)
    );

    const imgContainer = document.createElement("div");
    imgContainer.classList.add("imgWrapper");
    imgContainer.append(img, heart);

    card.append(
        imgContainer, title, readMoreBtn
    );
    displayResult.appendChild(card);

}


    // toggle option leven geven
    function toggleFavorite(recipe, heartIcon) {
        const index = favoriteRecipes.findIndex(r => r.Name === recipe.Name);
        if (index === -1) {
            favoriteRecipes.push(recipe);
            heartIcon.src = "./assets/icons/favorite2.png";
            alert(`${recipe.Name} saved!`);
        } else {
            favoriteRecipes.splice(index, 1);
            heartIcon.src = "./assets/icons/favorite1.png";
            alert(`${recipe.Name} removed from favorites!`)
        }

        //opslaan in localstorage
        localStorage.setItem("favoriteRecipes", JSON.stringify(favoriteRecipes));
    }

    //Dialog/ Modal openen
    function openDialog(recipe) {
        dialogContent.innerHTML = "";

        const author = document.createElement("p");
        author.textContent = `Author: ${recipe.Author || "Unknown"}`;

        const title  = document.createElement("h2");
        title.textContent = recipe.Name;

        const ingrendientsTitle = document.createElement("h3");
        ingrendientsTitle.textContent = "Ingredients: ";

        const list = document.createElement("ul");
        const ingredients = recipe.Ingredients || [];

        ingredients.forEach(i => {
            const li = document.createElement("li");
            li.textContent = i;
            list.appendChild(li);
        });

        const methodTitle = document.createElement("h3");
        methodTitle.textContent = "Method: ";

        const methodList = document.createElement("ul");
        const method = recipe.Method || [];

        method.forEach(step => {
            const li = document.createElement("li");
            li.textContent = step;
            methodList.appendChild(li);
        })

        //Extra save btn aanmaken
        const saveBtn = document.createElement("button");
        saveBtn.textContent = "Save Recipe";
        saveBtn.classList.add("saveBtn");

        saveBtn.addEventListener(
            "click", () => {
                const idx = favoriteRecipes.findIndex(
                    r => r.Name === recipe.Name
                );

                if (idx === -1) {
                    favoriteRecipes.push(recipe);
                    localStorage.setItem("favoriteRecipes", JSON.stringify(favoriteRecipes));
                    alert(`${recipe.Name} saved!`);
                } else {
                    alert(`${recipe.Name} is already saved!`);
                }
            });

            dialogContent.append(
                author,
                title,
                ingrendientsTitle,
                list,
                methodTitle,
                methodList,
                saveBtn
            );

            dialog.showModal();
    }

    function renderResults(selectedRadio, results) {
        displayResult.innerHTML = "";


        if (selectedRadio === "auteur") {

            const authors = getAuthors(results);

            authors.forEach(authorName => {
                const authorCard = document.createElement("div");
                authorCard.classList.add("authorCard");

                //Afbeelding voor de leuk.
                const img = document.createElement("img");
                img.src = "./assets/foto/chef-Avatar.jpg";
                img.alt = authorName;
                img.classList.add("authorImg");

                //Tekst voor de auteur
                const name = document.createElement("p");
                name.textContent = authorName;

                // img + name toevoegen aan card
                authorCard.append(img, name);

                // bij klik, opent modal
                authorCard.addEventListener("click", () => {
                    const authorRecipes = byTheCheff(savedRecipes, authorName);
                    dialogContent.innerHTML = `<h2>${authorName}</h2>`;

                showRecipeByName(authorRecipes).forEach(
                    recipeName => {
                    const p = document.createElement("p");
                    p.textContent = recipeName;
                    p.classList.add("modal-recept-names")
                    dialogContent.appendChild(p);
                });

                    dialog.showModal();
                });

                displayResult.appendChild(authorCard);

            })
        }

        else if (selectedRadio === "ingredient"){

            const allIngredients = toonIngredienten(results);
            const uniqueIngredients = [...new Set(allIngredients)];

            uniqueIngredients.forEach(ing => {
                const ingCard = document.createElement("div");
                ingCard.classList.add("ingCard");
                ingCard.textContent = ing;

                // bij klik, opent modal
                ingCard.addEventListener("click", () => {
                    const gevonden = ingredientWith(savedRecipes, ing);
                    dialogContent.innerHTML = `<h2>Recipes with ${ing}</h2>`;

                    gevonden.forEach(recipe => {
                        const p = document.createElement("p");
                        p.textContent = recipe.Name;
                        dialogContent.appendChild(p);
                    });

                    dialog.showModal();
                });

                displayResult.appendChild(ingCard);

            });
        }

        else if (selectedRadio === "recept") {
            results.forEach(recipe => renderRecipeCard(recipe));
        }
    }

    // Na validatie
    function afterValidate() {
        errorMsg.textContent = "";
        errorMsg.style.display = "none";
        displayResult.innerHTML = "";

        const selectedRadio = chosenOption;
        const searchTerm = inputField.value.trim();

        if (!selectedRadio || !searchTerm) {
            showError("Select an option and fill in a search term", errorMsg);
            return;
        }

        const recept = savedRecipes;
        let results = [];

        switch (selectedRadio) {
            case "auteur":
                results = byTheCheff(recept, searchTerm);
                break;

            case "recept":
                results = getRecipeByName(recept, searchTerm);
                break;

            case "ingredient":
                results = ingredientWith(recept, searchTerm);
                break;

            default:
                showError("Unknown search option", errorMsg);
                return;
        }

        console.log("results found: ", results);

        if (results.length === 0) {
            showError("Sorry, no recipes found", errorMsg);
            return;
        }

        renderResults(selectedRadio, results);

    }

    closeBtn.addEventListener("click", () => {
        dialog.close();
    });

    dialog.addEventListener("click", (e) => {
        if (e.target === dialog) {
            dialog.close();
        }
    });

    // Laad favo's van localStorage

    if (favoContainer) {
        loadFavorites();
    }

    function loadFavorites() {
        const saved = localStorage.getItem("favoriteRecipes");
        favoContainer.innerHTML = "";

        if (!saved) {
            favoContainer.textContent = "You have no favorite recipes yet.";
            return;
        }

        const favorites = JSON.parse(saved);

        if (favorites.length === 0) {
            favoContainer.classList.add("empty");
            return;
        } else {
            favoContainer.classList.remove("empty")
        }

        favorites.forEach(recipe => {
            const card = document.createElement("div");
            card.classList.add("recipeCard");

            const img = document.createElement("img");
            img.src = "./assets/foto/allCakes.jpg";
            img.alt = recipe.Name;
            img.classList.add("recipeImg");

            const title = document.createElement("h3");
            title.textContent = recipe.Name;

            const removeBtn = document.createElement("button");
            removeBtn.textContent = "Remove";
            removeBtn.classList.add("removeBtn");

            removeBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                removeFavorite(recipe);
            });

            //hier modal openen
            card.addEventListener("click", () => {
                openDialog(recipe)
            })

            card.append(img, title, removeBtn);
            favoContainer.appendChild(card);
        });
    }

    //Favo's verwijderen
    function removeFavorite(recipe) {
        const saved = JSON.parse(localStorage.getItem("favoriteRecipes")) || [];
        const index = saved.findIndex(r => r.Name === recipe.Name);

        if (index !== -1) {
            saved.splice(index, 1);
            localStorage.setItem("favoriteRecipes", JSON.stringify(saved));
            loadFavorites();
        }
    }