// models/person.js
const mongoose = require("mongoose");

mongoose.set("strictQuery", false);

const url = process.env.MONGODB_URI;
console.log("connecting to", url);

mongoose
  .connect(url)
  .then(() => {
    console.log("connected to MongoDB");
  })
  .catch((error) => {
    console.error("error connecting to MongoDB:", error.message);
  });

const phoneRegex = /^\d{2,3}-\d+$/;

const personSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Person name required"],
    minlength: [3, "Name must be at least 3 characters long"],
    unique: true, // creates unique index (not a validator)
  },
  number: {
    type: String,
    required: [true, "Number required"],
    minlength: [8, "Number must be at least 8 characters"],
    validate: {
      validator: (v) => phoneRegex.test(v),
      message: (props) =>
        `${props.value} is not a valid phone number (expected format: 02-xxxxxxx or 040-xxxxxxx)`,
    },
  },
});

// Remove _id and __v, convert _id to id
personSchema.set("toJSON", {
  transform: (document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
  },
});

// Ensure a unique index is created (run once / at app start)
personSchema.index({ name: 1 }, { unique: true });

module.exports = mongoose.model("Person", personSchema);
