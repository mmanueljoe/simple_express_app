// This code sets up a basic Express server that listens on port 3000. It imports the Express library, creates an instance of an Express application, and starts the server to listen for incoming HTTP requests. When the server is running, it logs a message to the console indicating that it is operational.
const express = require("express");


// ========== SERVER SETUP ==========

// app is an Express application - a function that handles HTTP requests
// When you call express(), it creates an instance of an Express application that you can use to define routes, middleware, and other server functionality.
const app = express();


// ========== MIDDLEWARE ==========

// This line adds middleware to the Express application that parses incoming JSON payloads. It allows the server to understand and process JSON data sent in the body of HTTP requests, making it easier to work with APIs that use JSON for data exchange.
// without this line, the server would not be able to parse JSON data from incoming requests, and any attempt to access req.body would result in undefined.
app.use(express.json());


// custom middleware function that logs the HTTP method and URL of each incoming request to the console. This is useful for debugging and monitoring purposes, as it provides insight into the traffic hitting the server.
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`${req.method} ${req.url} - ${timestamp}`);
    next(); // calls the next middleware function in the stack
    // without calling next(), the request would be left hanging and the server would not respond to the client
})

// ========== DATA STORAGE ==========

// simulating a database with an in-memory array of users
const users = [
    { id: 1, name: "Alice", email: "alice@example.com"},
    { id: 2, name: "Bob", email: "bob@example.com"},
    { id: 3, name: "Charlie", email: "charlie@example.com"}
];

let nextId = 4; // variable to keep track of the next user ID to assign

// ========== GET REQUESTS ==========

// GET - /users - returns a list of all users in the system
app.get("/users", (req, res) => {
    res.status(200).json(users);
});

// GET - /users/:id - returns a single user by their ID
app.get("/users/:id", (req, res, next) => {
    // parse int because req.params.id is always a string, but our user IDs are integers. This allows us to compare the user ID from the URL with the IDs in our users array correctly.
    try{

        const userId = Number.parseInt(req.params.id);
        if (Number.isNaN(userId)){
            const err = new Error("Invalid user ID! Id must be a number.");
            err.status = 400; // Bad Request
            return next(err); // pass the error to the next middleware (error handler)
        }
        
        const user = users.find(u => u.id === userId);
    
        // return early as a best practice to avoid unnecessary processing and to provide a clear response to the client when the requested resource is not found. If the user with the specified ID does not exist, we send a 404 Not Found status code along with an error message in JSON format. This informs the client that the requested resource could not be found, allowing them to handle the error appropriately on their end.
        if (!user){
            res.status(404).json({error: "User not found"});
        }
    
        res.status(200).json(user);
    }catch(err){
        next(err); // pass any unexpected errors to the error-handling middleware
    }
});



// ========== POST REQUESTS ==========
app.post("/users", (req, res) => {
    // destructuring assignment to extract the name and email properties from the req.body object, which contains the data sent by the client in the body of the POST request. This allows us to easily access the name and email values when creating a new user.
    // this exist because of the line app.use(express.json()) which allows us to parse JSON data from incoming requests and access it via req.body. Without that middleware, req.body would be undefined, and we would not be able to extract the name and email properties from it.
    const { name, email } = req.body;

    // basic validation
    if(!name || !email){
        return res.status(400).json({error: "Name and email are required"});
    }

    const newUser = {
        id: nextId++,
        name,
        email
    }

    users.push(newUser);

    // 201 - not 200. specifically means a resource was created
    res.status(201).json(newUser);
});


// ========= PUT REQUESTS ==========
// replaces an existing user with new data. It takes the user ID from the URL parameters and the new name and email from the request body. It first checks if a user with the specified ID exists, and if not, it returns a 404 Not Found error. If the user exists, it performs basic validation to ensure that both name and email are provided. If validation passes, it updates the user in the users array and returns the updated user data in the response.
app.put("/users/:id", (req, res) => {
    const userId = Number.parseInt(req.params.id);
    const { name, email } = req.body;

    const index = users.findIndex(u => u.id === userId);

    if(index === -1){
        res.status(404).json({error: "User not found"});
    }

    // basic validation
    if(!name || !email){
        return res.status(400).json({error: "Name and email are required"});
    }

    users[index] = { id: userId, name, email };

    res.status(200).json(users[index]);
});


// ========== DELETE REQUESTS ==========
app.delete("/users/:id", (req, res) => {
    const userId = Number.parseInt(req.params.id);

    const index = users.findIndex(u => u.id === userId);

    if(index === -1){
        res.status(404).json({error: "User not found"});
    }

    users.splice(index, 1);

    // 204 - No Content. This status code indicates that the request was successful, but there is no content to send in the response body. It is commonly used for DELETE requests to indicate that the resource has been successfully deleted and there is nothing else to return.
    res.status(204).send();
});


// ========== ERROR HANDLING ==========
// This is a custom error-handling middleware function in Express. It takes four parameters: err (the error object), req (the request object), res (the response object), and next (a function to pass control to the next middleware). When an error occurs in the application, this middleware will catch it and send a JSON response with a 500 Internal Server Error status code, along with an error message. This helps to ensure that any unexpected errors are handled gracefully and that the client receives a consistent error response.
app.use((err, req, res, next) => {
    console.error(err.stack); // logs the error stack trace to the console for debugging purposes

    res.status(err.status || 500).json({ error: "Internal Server Error" }); // sends a JSON response with a 500 status code and an error message to the client
})


// ========== SERVER STARTUP ==========

// defines the port number the server will listen on
const PORT = 3000;

// starts the server and listens for incoming requests on the specified port
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


