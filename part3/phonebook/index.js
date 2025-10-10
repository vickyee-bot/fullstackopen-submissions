// index.js
require("dotenv").config();
const express = require("express");
const morgan = require("morgan");
const Person = require("./models/person");

const app = express();

app.use(express.json());
app.use(express.static("dist"));

// morgan setup to show POST body
morgan.token("body", (req) =>
  req.method === "POST" || req.method === "PUT" ? JSON.stringify(req.body) : ""
);
app.use(
  morgan(":method :url :status :res[content-length] - :response-time ms :body")
);

// Routes ------------------------------------------------
app.get("/", (req, res) => {
  res.send("<h1>Phonebook API</h1>");
});

// GET all
app.get("/api/persons", (req, res, next) => {
  Person.find({})
    .then((persons) => res.json(persons))
    .catch((error) => next(error));
});

// INFO
app.get("/info", (req, res, next) => {
  Person.countDocuments({})
    .then((count) => {
      const time = new Date();
      res.send(`
        <p>Phonebook has info for ${count} people</p>
        <p>${time}</p>
      `);
    })
    .catch((error) => next(error));
});

// GET one
app.get("/api/persons/:id", (req, res, next) => {
  Person.findById(req.params.id)
    .then((person) => {
      if (person) res.json(person);
      else res.status(404).end();
    })
    .catch((error) => next(error));
});

// CREATE
app.post("/api/persons", (req, res, next) => {
  const { name, number } = req.body;

  if (!name || !number) {
    return res.status(400).json({ error: "name or number is missing" });
  }

  const person = new Person({ name, number });

  person
    .save()
    .then((savedPerson) => res.json(savedPerson))
    .catch((error) => next(error));
});

// UPDATE
app.put("/api/persons/:id", (req, res, next) => {
  const { name, number } = req.body;

  const update = { name, number };

  Person.findByIdAndUpdate(req.params.id, update, {
    new: true,
    runValidators: true,
    context: "query",
  })
    .then((updatedPerson) => {
      if (updatedPerson) res.json(updatedPerson);
      else res.status(404).end();
    })
    .catch((error) => next(error));
});

// DELETE
app.delete("/api/persons/:id", (req, res, next) => {
  Person.findByIdAndDelete(req.params.id)
    .then(() => res.status(204).end())
    .catch((error) => next(error));
});

// Unknown endpoint
const unknownEndpoint = (req, res) => {
  res.status(404).send({ error: "unknown endpoint" });
};
app.use(unknownEndpoint);

// Error handler
const errorHandler = (error, req, res, next) => {
  console.error(error.name, error.message);

  if (error.name === "CastError") {
    return res.status(400).send({ error: "malformatted id" });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({ error: error.message });
  }

  // Mongo duplicate key error
  if (error.code && error.code === 11000) {
    // extract the duplicate field from errmsg if needed
    return res.status(400).json({ error: "name must be unique" });
  }

  next(error);
};
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
