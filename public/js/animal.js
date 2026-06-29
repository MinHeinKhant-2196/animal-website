function loadAnimalData() {

    var animalArray = [];

    fetch('/animal', {
        method: 'GET'
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error: The response was not OK')
            }

            return response.json();
        })
        .then(data => {
            animalArray = data
            console.log(animalArray);
            insertDynamicAnimals(animalArray)
        })
        .catch(error => {
            console.error('Error:', error);

            var error_msg = document.getElementById('card-container');

            error_msg.innerHTML = `<p style="font-size:20px; margin-left:330px; margin-top: 60px;">Loading Animal Data Failed! Please check the server!</p>`;
        })
}




function insertDynamicAnimals(arrayOfAnimal) {

    //retrieve dynamic animal data container via id
    var dynamicAnimalList = document.getElementById('card-container')

    //start build new HTML
    var newContent = ""; //start the new HTML with empty

    for (var i = 0; i < arrayOfAnimal.length; i++) {

        console.log(arrayOfAnimal[i]);

        newContent += `
            <div class="animal-card">
                <img src="${arrayOfAnimal[i].animal_image}" class="animal-img" alt="animal image" onerror="this.onerror=null; this.src='images/pawerror.jpg';">
                <p class="animal-species">Species : ${arrayOfAnimal[i].species_name}</p>
                <p class="animal-breed">Breed : ${arrayOfAnimal[i].breed_name}</p>
                <p class="animal-age">Age : ${arrayOfAnimal[i].animal_age}</p>
                <p class="status">Adoption Status : ${arrayOfAnimal[i].adoption_status}</p>

                <button 
                    class="button" 
                    id="detailed-profile-button"
                    restId="${arrayOfAnimal[i].animal_id}"
                    onclick="detailAnimal(this)">
                    More detail information
                </button><br><br>

                <button 
                    type="button" 
                    class="button" 
                    id="edit-button"
                    onclick="editAnimal(this)" 
                    restId="${arrayOfAnimal[i].animal_id}">
                    Edit
                </button>
                
                <button 
                    type="button" 
                    class="button" 
                    id="delete-button"
                    onclick="confirmDelete(this)" 
                    restId="${arrayOfAnimal[i].animal_id}">
                    Delete
                </button>
            </div>`;

        /*The 'this' keyword is used here to pass the
        specific element (button) that was clicked
        into the respective function.
        This way, we can make use of the element
        (button) to get the 'restId' attribute.*/
    }

    //Update the innerHTML, once after building the complete HTML string
    dynamicAnimalList.innerHTML = newContent;
}





function addAnimalData() {

    var year = Number(document.getElementById('age-year').value);
    var month = Number(document.getElementById('age-month').value);

    if (year === 0 && month === 0) {
        alert('Age cannot be "0".');
        return;
    }

    if (!Number.isInteger(year) || !Number.isInteger(month)) {
        alert('Age must be whole numbers only!');
        return;
    }

    if (year < 0 || month < 0 || month > 11) {
        alert('Invalid age range.');
        return;
    }


    //retrieve form element by id
    var formElement = document.getElementById('insertForm');

    //to collect all the form fields and values
    var formData = new FormData(formElement);

    //convert form data to a plain object that is convertible to a JSON string
    var animalData = Object.fromEntries(formData.entries());

    if (Number(year) === 0) {
        if (Number(month) === 1) {
            animalData.animal_age = `${month} month`;
        }
        else {
            animalData.animal_age = `${month} months`;
        }
    }
    else if (Number(year) === 1) {
        if (Number(month) === 1) {
            animalData.animal_age = `${year} year and ${month} month`;
        }
        else if (Number(month) === 0) {
            animalData.animal_age = `${year} year`;
        }
        else {
            animalData.animal_age = `${year} year and ${month} months`;
        }
    }
    else {
        if (Number(month) === 1) {
            animalData.animal_age = `${year} years and ${month} month`;
        }
        else if (Number(month) === 0) {
            animalData.animal_age = `${year} years`;
        }
        else {
            animalData.animal_age = `${year} years and ${month} months`;
        }
    }


    delete animalData.age_year
    delete animalData.age_month

    //convert the data from JavaScript plain object to a JSON string
    var jsonString = JSON.stringify(animalData);


    fetch('/animal', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json' //to let server know the data I'm sending is JSON text
        },
        body: jsonString, //puts your data inside the request and sends it to the server
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error: The response was not ok.')
            }
            return response.json()
        })
        .then(data => {
            location.href = "/animal.html";
        })
        .catch(error => {
            console.error('Error:', error);
        })
}

function confirmDelete(buttonElement) {
    const deleteConfirmed = confirm("Are you sure you want to delete this animal?");

    if (deleteConfirmed) {
        deleteAnimalData(buttonElement);
    }
}

function deleteAnimalData(buttonElement) {

    //use getAttribute to extract the value of restId
    var id = buttonElement.getAttribute("restId");

    //create the url of the API to call
    var api_url = "/animal/" + id;

    fetch(api_url, {
        method: "DELETE"
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Please check the console for error.');
            }
            return response.json();
        })
        .then(data => {
            alert("Animal deleted successfully!");
            location.href = '/animal.html';
        })
        .catch(error => {
            console.error('Error:', error);
        })

}

function editAnimal(buttonElement) {

    var id = buttonElement.getAttribute('restId');
    location.href = '/update_animal.html?animal_id=' + id;
}


function loadAnimalDetail() {

    var animalArray = [];
    var params = new URLSearchParams(location.search);
    var id = params.get('animal_id');
    var api_url = '/animal/' + id;

    fetch(api_url, {
        method: 'GET'
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error: The response was not OK');
            }
            return response.json();
        })
        .then(data => {
            animalArray = data;
            console.log(animalArray);
            setAnimalDetail(animalArray[0])
        })
        .catch(error => {
            console.error('Error:', error);
        })
}


function parseAge(ageString) {
    var year = 0;
    var month = 0;

    if (ageString.includes("year")) {
        var parts = ageString.split("and");

        year = parseInt(parts[0]);

        // only set month if "and" exists
        if (parts.length > 1) {
            month = parseInt(parts[1]);
        }
    } else {
        // example: "5 months"
        month = parseInt(ageString);
    }

    return { year, month };
}



function setAnimalDetail(animal) {

    document.getElementById('animal-id-tb').value = animal.animal_id;
    document.getElementById('animal-name-tb').value = animal.animal_name;

    const speciesValueToInputValue = { "Dog": 1, "Cat": 2, "Bird": 3, "Fish": 4, "Rabbit": 5, "Snake": 6, "Turtle": 7, "Whale": 8, "Hamster": 9, "Tiger": 10 , "Others": 11};
    document.getElementById('animal-species-tb').value = speciesValueToInputValue[animal.species_name];

    var age = parseAge(animal.animal_age);

    document.getElementById('age-year').value = age.year;
    document.getElementById('age-month').value = age.month;


    document.getElementById('animal-breed-tb').value = animal.breed_name;
    document.getElementById('animal-gender-tb').value = animal.animal_gender;
    document.getElementById('animal-adoption-status').value = animal.adoption_status;
    document.getElementById('animal-image-url').value = animal.animal_image;
    document.getElementById('description').value = animal.personality_description;

}


function updateAnimalData() {

    var year = Number(document.getElementById('age-year').value);
    var month = Number(document.getElementById('age-month').value);

    if (year === 0 && month === 0) {
        alert('Age cannot be "0".');
        return;
    }

    if (!Number.isInteger(year) || !Number.isInteger(month)) {
        alert('Age must be whole numbers only!');
        return;
    }

    if (year < 0 || month < 0 || month > 11) {
        alert('Invalid age range.');
        return;
    }

    var params = new URLSearchParams(location.search);
    var id = params.get('animal_id');
    var api_url = '/animal/' + id;

    var formElement = document.getElementById('updateAnimalForm');
    var formData = new FormData(formElement);
    var animalData = Object.fromEntries(formData.entries());

    if (Number(year) == 0) {
        if (Number(month) == 1) {
            animalData.animal_age = `${month} month`;
        }
        else {
            animalData.animal_age = `${month} months`;
        }
    }
    else if (Number(year) == 1) {
        if (Number(month) == 1) {
            animalData.animal_age = `${year} year and ${month} month`;
        }
        else if (Number(month) == 0) {
            animalData.animal_age = `${year} year`;
        }
        else {
            animalData.animal_age = `${year} year and ${month} months`;
        }
    }
    else {
        if (Number(month) == 1) {
            animalData.animal_age = `${year} years and ${month} month`;
        }
        else if (Number(month) == 0) {
            animalData.animal_age = `${year} years`;
        }
        else {
            animalData.animal_age = `${year} years and ${month} months`;
        }
    }


    delete animalData.age_year
    delete animalData.age_month


    var jsonString = JSON.stringify(animalData);

    fetch(api_url, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: jsonString
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error: The response was not OK');
            }
            return response.json();
        })
        .then(data => {
            location.href = '/animal.html';
        })
        .catch(error => {
            console.error('Error:', error)
        })
}



function detailAnimal(buttonElement) {

    var id = buttonElement.getAttribute('restId');
    location.href = '/animal_detailed_profile.html?animal_id=' + id;
}


function getMoreDetail() {

    var animalArray = [];
    var parameter = new URLSearchParams(location.search);
    var id = parameter.get('animal_id');
    console.log(id);
    var api_url = '/animal/' + id;
    console.log(api_url);

    fetch(api_url, {
        method: 'GET'
    })
        .then(response => {
            if (!response.ok) {
                throw new Error('Error: The response was not OK');
            }
            return response.json();
        })
        .then(data => {
            animalArray = data;
            console.log(animalArray);
            showMoreDetail(animalArray)
        })
        .catch(error => {
            console.error('Error:', error)
        })
}


function showMoreDetail(arrayOfAnimal) {

    var details = document.getElementById('detail-body');

    var newContent = `
                    <div id="whole-frame">
                        <div class="image-frame">
                            <img src=${arrayOfAnimal[0].animal_image} id="detail-image">
                        </div>
                        <div class="text-frame">
                            <h1>${arrayOfAnimal[0].animal_name}</h1>
                            <p id="detail-name">Name : ${arrayOfAnimal[0].animal_name}</p>
                            <p id="detail-species">Species : ${arrayOfAnimal[0].species_name}</p>
                            <p id="detail-age">Age : ${arrayOfAnimal[0].animal_age}</p>
                            <p id="detail-breed">Breed : ${arrayOfAnimal[0].breed_name}</p>
                            <p id="detail-gender">Gender : ${arrayOfAnimal[0].animal_gender}</p>
                            <p id="detail-status">Adoption Status : ${arrayOfAnimal[0].adoption_status}</p>
                            <p id="detail-description">Personality/Temperament Description : <br>${arrayOfAnimal[0].personality_description}</p>
                        </div>
                    </div>`

    details.innerHTML = newContent;
}

function enter(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        searchAnimal();
    }
}



function goHomeSearch() {
    var input = document.getElementById("search-input").value.trim();
    if (input === "") {
        location.href = "/animal.html";
    } else {
        location.href = "/animal.html?user_input=" + encodeURIComponent(input);
    }
}

function enterGoHome(event) {
    if (event.key === "Enter") {
        event.preventDefault();
        goHomeSearch();
    }
}

function initAnimalHome() {
    var url = new URLSearchParams(location.search);
    var keyword = url.get("user_input");

    if (keyword && keyword.trim() !== "") {
        document.getElementById("search-input").value = keyword;
        searchAnimal();   
    } else {
        loadAnimalData(); 
    }
}



function searchAnimal() {

    var user_input = document.getElementById('search-input').value.trim();

    if (user_input === "") {
        document.getElementById('search-heading').innerText = "Animals List";
        loadAnimalData();
        return;
    }
    else {
        var after_search_data = []
        var api_url = '/animal_search/' + encodeURIComponent(user_input);

        fetch(api_url, {
            method: 'GET',
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Error: The response was not OK');
                }
                return response.json();
            })
            .then(data => {
                
                if (data.length === 0) {
                    noDataResult(user_input);
                }
                else {
                    searchResult(user_input);
                }

                after_search_data = data;
                insertDynamicAnimals(after_search_data);

            })
            .catch(error => {
                console.error('Error:', error)
            })
    }
}



function noDataResult(user_input) {

    var resultHeading = document.getElementById('search-heading')

    var newHeading = `   
                        <p class="main-heading" 
                        id="search-heading1"  
                        onload="searchResult()">

                        <img src="images/ChatGPT Image Feb 7, 2026, 05_30_19 PM.png" id="cannotfind"><br><br>
                        
                        No animals found matching "<span id="highlight">${user_input}</span>".<br>
                        Try searching dog, cat, male, female.

                        </p>`

    resultHeading.innerHTML = newHeading;
}


function searchResult(heading) {

    var resultHeading = document.getElementById('search-heading')

    var newHeading = `<p class="main-heading" id="search-heading" onload="searchResult()">Search Results for '${heading}'</p>`

    resultHeading.innerHTML = newHeading;
}



