const express = require('express');
const db = require('./db');
const { error } = require('node:console');
const app = express();
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const { request } = require('node:http');
const JWT_SECERT = "raman25";
// create publicly accessible folder
app.use('/uploads', express.static('uploads'));
app.use(express.json());

// add a new data and register

app.post('/add-NewData-students', (request, response) => {
    const { name, gender, email, age,salary,attendence,joining_date,experience_years,qualification,phone, birthdate, city, address, state, country, password, department, image, description } = request.body;

    if (!name || !gender || !email || !age||!salary ||!attendence||!joining_date ||!experience_years||!qualification ||!phone || !birthdate || !city || !address || !state || !country || !password || !department || !image || !description) {
        return response.status(400).json({
            message: "please provide all required fields"
        });
    }

    const sql = "INSERT INTO students(name, gender, email, age, phone, birthdate, city, address, state, country, password, department, image, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

    db.query(sql, [name, gender, email, age,salary,attendence,joining_date,experience_years,qualification, phone, birthdate, city, address, state, country, password, department, image, description], (error, result) => {
        if (error) {
            console.log("error", error);
            return response.status(500).json({ message: "database error" });
        }

        response.status(201).json({
            message: "new student added successfully",
            id: result.insertId,
            students: {
                name,
                gender,
                email,
                age,
                salary,
                attendence,
                joining_date,
                experience_years,
                qualification,
                phone,
                birthdate,
                city,
                address,
                state,
                country,
                password,
                department,
                image,
                description
            }
        });
    });
});

// login


app.post('/login-data', (request, response) => {

    const { email, password } = request.body;

    if (!email || !password) {
        return response.status(400).json({
            message: "please provide email and password"
        });
    }

    const sql = "SELECT * FROM students WHERE email=? AND password=?";

    db.query(sql, [email, password], (error, result) => {

        if (error) {
            console.log("error:", error);
            return response.status(500).json({ message: "database error" });
        }

        if (result.length === 0) {
            return response.status(401).json({
                message: "Invalid email or password"
            });
        }

        // generate token
        const token = jwt.sign(
            { email: email },
            JWT_SECERT,
            { expiresIn: "2h" }
        );

        return response.status(200).json({
            message: "login successful",
            token: token,
            user: result[0]
        });

    });
});


// view a profile Testing 


app.get('/view-profile', (request, response) => {

    const authHeader = request.headers['authorization'];

    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return response.status(401).json({
            message: "token missing"
        });
    }

    jwt.verify(token, JWT_SECERT, (error, result) => {
        if (error) {
            return response.status(403).json({
                message: "invalid token"
            });
        }
        else {
            response.json({
                message: "this is your profile",
                token: result
            });
        }
    });
});


// get data

app.get('/read-Data-students', (request, response) => {

    const sql = "SELECT * FROM students";

    db.query(sql, (error, result) => {
        if (error) {
            console.log("error", error);
            return response.status(500).json({ message: "database error" });
        }

        response.status(200).json({
            message: "students added successfully",
            id: result.insertId,
            students: result


        });
    });
});

// get specific id

app.get('/read-students-id/:id', (request, response) => {
    const id = parseInt(request.params.id);
    const sql = "SELECT id FROM students";

    db.query(sql, [id], (error, result) => {
        if (error) {
            console.log("error", error);
            return response.status(500).json({ message: "database error" });
        }

        response.status(200).json({
            message: "students added successfully",
            students: result
        });
    });
});




// update all fiels by using  put methods

app.put('/update-all-fields-id/:id', (request, response) => {
    const id = parseInt(request.params.id);

    const { name, gender, email, age,salary,attendence,joining_date,experience_years,qualification,phone, birthdate, city, address, state, country, password, department, image, description } = request.body;

    const sql = `
        UPDATE students 
        SET name=?, gender=?, email=?, age=?,salary=?,attendence=?,joining_date=?,experience_years=?,qualification=?, phone=?, birthdate=?, city=?, address=?, state=?, country=?, password=?, department=?, image=?, description=?
        WHERE id=?
    `;

    db.query(sql, [name, gender, email, age,salary,attendence,joining_date,experience_years,qualification, phone, birthdate, city, address, state, country, password, department, image, description, id], (error, result) => {
        if (error) {
            console.log("error", error);
            return response.status(500).json({ message: "database error" });
        }

        response.status(200).json({
            message: "student updated successfully",
            id: id,
            students: result
        });
    });
});

// update single fields
app.patch('/single-field-update/:id', (request, response) => {
    const id = parseInt(request.params.id);
    const { email } = request.body;

    const sql = `
        UPDATE students 
        SET email=?
        WHERE id=?
    `;

    db.query(sql, [email, id], (error, result) => {
        if (error) {
            console.log("error", error);
            return response.status(500).json({ message: "database error" });
        }

        response.status(200).json({
            message: "student updated successfully",
            id: id,
            email: email
        });
    });
});


// delete method

app.delete('/delete-id/:id', (request, response) => {

    const id = parseInt(request.params.id);
    const sql = "DELETE FROM students WHERE id=?";
    db.query(sql, [id], (error, result) => {
        if (error) {
            console.log("erroe" + error);
        }
        else {
            response.status(201).json({
                message: "the data is delete successfully",
                id: id
            })
        }
    });
})


////// UPLOADS IMAGE

// create multer storage
const storage = multer.diskStorage({
    destination: './uploads',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// initialize multer
const upload = multer({ storage: storage });


// image upload in mysql by post method
app.post('/add-image', upload.single("photos"), async (request, response) => {

    // Check file upload
    if (!request.file) {
        return response.status(400).json({
            message: "please upload students image"
        });
    }

    const { name, gender, email, age, phone, birthdate, city, address, state, country, password, department, description } = request.body;

    const filename = request.file.filename; // uploaded image ka naam

    try {
        // Insert query
        const [result] = await db.query(
            "INSERT INTO students(name, gender, email, age,salary,attendence,joining_date,experience_years,qualification, phone, birthdate, city, address, state, country, password, department, image, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            [name, gender, email, age,salary,attendence,joining_date,experience_years,qualification, phone, birthdate, city, address, state, country, password, department, filename, description]
        );

        response.status(201).json({
            message: "students added successfully",
            students: {
                studentsId: result.insertId,
                name,
                gender,
                email,
                age,
                salary,
                attendence,
                joining_date,
                experience_years,
                qualification,
                phone,
                birthdate,
                city,
                address,
                state,
                country,
                password,
                department,
                image: filename,
                description
            }
        });

    } catch (error) {
        console.log(error);
        response.status(500).json({
            message: "server internal error"
        });
    }
});

// image fetch by get method


app.get('/images-fetch', (request, response) => {
    db.query("SELECT * FROM students", (err, result) => {
        if (err) {
            console.log(err);
            return response.status(500).json({
                message: "server internal error"
            });
        }

        response.status(200).json({
            message: "students fetched successfully",
            data: result
        });
    });
});


// put method to update all images


// UPDATE IMAGE + OTHER FIELDS USING PUT

app.put('/update-image/:id', upload.single("producting"), async (request, response) => {

    const studentId = request.params.id;

    // Check file upload
    if (!request.file) {
        return response.status(400).json({
            message: "please upload students image"
        });
    }

    const { name, gender, email, age,salary,attendence,joining_date,experience_years,qualification, phone, birthdate, city, address, state, country, password, department, description } = request.body;

    const filename = request.file.filename; // new uploaded image

    try {
        // Update query
        const [result] = await db.query(
            `UPDATE students SET 
                name=?, gender=?, email=?, age=?,salary=?,attendence=?,joining_date=?,experience_years=?,qualification=?,
                 phone=?, birthdate=?, city=?, address=?, 
                state=?, country=?, password=?, department=?, image=?, description=? 
             WHERE id=?`,
            [name, gender, email, age,salary,attendence,joining_date,experience_years,qualification, phone, birthdate, city, address, state, country, password, department, filename, description, studentId]
        );

        response.status(200).json({
            message: "students updated successfully",
            students: {
                studentsId: studentId,
                name,
                gender,
                email,
                age,
                salary,
                attendence,
                joining_date,
                experience_years,
                qualification,
                phone,
                birthdate,
                city,
                address,
                state,
                country,
                password,
                department,
                image: filename,
                description
            }
        });

    } catch (error) {
        console.log(error);
        response.status(500).json({
            message: "server internal error"
        });
    }
});

// patch method 


app.patch('/patch-images/:id', upload.single("producting"), async (request, response) => {

    const studentId = request.params.id;

    // Check file upload
    if (!request.file) {
        return response.status(400).json({
            message: "please upload students image"
        });
    }

    const { name, gender, email, age,salary,attendence,joining_date,experience_years,qualification, phone, birthdate, city, address, state, country, password, department, description } = request.body;

    const filename = request.file.filename; // new uploaded image

    try {
        // Update query
        const [result] = await db.query(
            `UPDATE students SET 
                name=?, gender=?, email=?, age=?,salary=?,attendence=?,joining_date=?,experience_years=?,qualification=?,
                 phone=?, birthdate=?, city=?, address=?, 
                state=?, country=?, password=?, department=?, image=?, description=? 
             WHERE id=?`,
            [name, gender, email, age,salary,attendence,joining_date,experience_years,qualification, phone, birthdate, city, address, state, country, password, department, filename, description, studentId]
        );

        response.status(200).json({
            message: "students updated successfully",
            students: {
                studentsId: studentId,
                name,
                gender,
                email,
                age,
                salary,
                attendence,
                joining_date,
                experience_years,
                qualification,
                phone,
                birthdate,
                city,
                address,
                state,
                country,
                password,
                department,
                image: filename,
                description
            }
        });

    } catch (error) {
        console.log(error);
        response.status(500).json({
            message: "server internal error"
        });
    }
});

// delete method 


app.delete('/remove-students/:id', async (request, response) => {

    const studentId = request.params.id;

    try {

        const [result] = await db.query(
            "DELETE FROM students WHERE id=?",
            [studentId]
        );

        // student id exist nahi hai
        if (result.affectedRows === 0) {
            return response.status(404).json({
                message: "student not found"
            });
        }

        response.status(200).json({
            message: "student deleted successfully",
            studentsId: studentId
        });

    } catch (error) {
        console.log("error:", error);
        response.status(500).json({
            message: "server internal error"
        });
    }

});








app.listen(3000, () => {
    console.log("server is running on port 3000");
});
