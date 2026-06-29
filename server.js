var express = require("express");
var app = express();
var db = require("./db-connections");
app.use(express.json());

app.use(express.static("./public"));

app.route('/animal').get(function (req, res) {
    var sql = `
SELECT *
FROM animal_details
JOIN breed
    ON animal_details.breed_id = breed.breed_id
JOIN species
    ON breed.species_id = species.species_id
ORDER BY animal_details.animal_id;
`;
    db.query(sql, function (error, result) {
        if (error) {
            return handleDbError(res, error, msg = "Failed to load animals data!");
        } else {
            res.json(result);
        }
    });

});



app.route('/animal').post(function (req, res) {

    const animal_name = req.body.animal_name;
    const species_id = req.body.animal_species;
    const animal_age = req.body.animal_age;
    const breed_name = req.body.animal_breed;
    const animal_gender = req.body.animal_gender;
    const adoption_status = req.body.adoption_status;
    const animal_image = req.body.animal_image;
    const personality_description = req.body.personality_description;

    var find_breed_sql = `SELECT breed.breed_id 
                     FROM breed 
                     WHERE breed.species_id = ? AND breed.breed_name = ?;`

    db.query(find_breed_sql, [species_id, breed_name], function(error, result){

        if(error){
            throw error;
        }

        if(result.length > 0){
            const breed_id = result[0].breed_id;
            //console.log(result)
            insertAnimal(breed_id);
        }
        else{

            var insert_breed_sql = `INSERT INTO breed (breed_name, species_id) VALUES(?, ?);`

            db.query(insert_breed_sql, [breed_name, species_id], function(error, result){

                if(error){
                    throw error;
                }
                else{
                    const new_breed_id = result.insertId
                    //console.log(result.insertId);
                    insertAnimal(new_breed_id);
                }
            })
            
        }
    })

    function insertAnimal(breed_id){
        insert_animal_sql = `INSERT INTO animal_details
                                (animal_name, animal_age, animal_gender, breed_id, adoption_status, personality_description, animal_image)
                                VALUES(?, ?, ?, ?, ?, ?, ?);`

        db.query(insert_animal_sql, [animal_name, animal_age, animal_gender, breed_id, adoption_status, personality_description, animal_image], function(error, result){

            if(error){
                throw error;
            }
            else{
                res.json(result)
            }
        })
    }
});




app.route('/animal/:id').delete(function (req, res) {
    var sql = `DELETE FROM animal_adoption.animal_details WHERE animal_id=?;`

    var parameter = [req.params.id];

    db.query(sql, parameter, function (error, result) {
        if (error) {
            throw error;
        } else {
            res.json(result);
        }
    });
});


app.route('/animal/:id').get(function (req, res) {

    var sql = `SELECT
  animal_details.animal_id,
  animal_details.animal_name,
  animal_details.animal_age,
  animal_details.animal_gender,
  species.species_name,
  breed.breed_name,
  animal_details.adoption_status,
  animal_details.personality_description,
  animal_details.animal_image

FROM animal_details
JOIN breed ON animal_details.breed_id = breed.breed_id
JOIN species ON breed.species_id = species.species_id
WHERE animal_id = ?;`;

    var parameter = [req.params.id];

    db.query(sql, parameter, function (error, result) {

        if (error) {
            throw error;
        }
        else {
            res.json(result);
        }
    });
});


app.route('/animal/:id').put(function (req, res) {

    const animal_name = req.body.animal_name;
    const species_id = req.body.species_name;
    const animal_age = req.body.animal_age;
    const breed_name = req.body.breed_name;
    const animal_gender = req.body.animal_gender;
    const adoption_status = req.body.adoption_status;
    const animal_image = req.body.animal_image;
    const personality_description = req.body.personality_description;

    var parameter = [animal_name, species_id, animal_age, breed_name, animal_gender, adoption_status,animal_image, personality_description]


    var find_breed_sql = `SELECT breed.breed_id
                          FROM breed
                          WHERE breed_name = ? AND species_id = ?;`

    var insert_breed_sql = `INSERT INTO breed (breed_name, species_id) 
                           VALUES(?, ?);`

    var updateAnimalDetailsSql = `
                                UPDATE animal_adoption.animal_details
                                SET animal_name = ?,
                                    animal_age = ?,
                                    animal_gender = ?,
                                    breed_id = ?,
                                    adoption_status = ?,
                                    personality_description = ?,
                                    animal_image = ?
                                WHERE animal_id = ?;
                                `;

    db.query(find_breed_sql, [breed_name, species_id], function (error, result) {

        if (error) {
            throw error;
        }
        
        if (result.length > 0){
            const breed_id = result[0].breed_id;

            db.query(updateAnimalDetailsSql, [animal_name, animal_age, animal_gender, breed_id, adoption_status, personality_description, animal_image, req.params.id], function(error, result){
                if (error){
                    throw error;
                }
                else{
                    res.json(result);
                }
            })
        }

        else {
            db.query(insert_breed_sql, [breed_name, species_id], function(error, result){

                if (error){
                    throw error;
                }
                else{
                    const new_breed_id = result.insertId;

                    db.query(updateAnimalDetailsSql, [animal_name, animal_age, animal_gender, new_breed_id, adoption_status, personality_description, animal_image, req.params.id], function(error, result){

                        if (error){
                            throw error;
                        }
                        else{
                            res.json(result);
                        }
                    })
                }
            })
        }
    })
})



//API call for My additional feature 
app.route('/animal_search/:user_input').get(function (req, res) {

    var searchSQL = `
                    SELECT * FROM animal_details
                    JOIN breed
                        ON animal_details.breed_id = breed.breed_id
                    JOIN species
                        ON breed.species_id = species.species_id
                    WHERE animal_details.animal_name LIKE ?
                        OR animal_details.animal_gender = ?
                        OR species.species_name LIKE ?
                        OR breed.breed_name LIKE ?
                        OR animal_details.adoption_status LIKE ?;`

    var like_search = `%${req.params.user_input}%`;
    var exact_search = req.params.user_input;

    var parameter = [
        like_search,   // animal name
        exact_search,  // gender exact
        like_search,   // species
        like_search,   // breed
        like_search    // adoption status
    ]


    db.query(searchSQL, parameter, function (error, result) {
        if (error) {
            throw error;
        }
        else {
            res.json(result);
        }
    })
})



function handleDbError(res, error, msg = "Database error") {
  console.error("DB ERROR:", error);      // for server-programmer (me) to see error at console
  return res.status(500).json({ message: msg });  // for client to see error msg
}


app.listen(8080, "127.0.0.1");
console.log("web server running @ http://127.0.0.1:8080")