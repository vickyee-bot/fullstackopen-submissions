const mongoose = require("mongoose");

if (process.argv.length < 3) {
  console.log("give password as argument");
  process.exit(1);
}

const password = process.argv[2];

const url = `mongodb+srv://wanjirupeternjihia_db_user:${password}@cluster0.qlrzla2.mongodb.net/noteApp?retryWrites=true&w=majority&appName=Cluster0`;

mongoose.set("strictQuery", false);
mongoose.connect(url);

const noteSchema = new mongoose.Schema({
  content: String,
  important: Boolean,
});

const Note = mongoose.model("Note", noteSchema);

// const note = new Note({
//   content: "HTML is easy",
//   important: true,
// });

// const note1 = new Note({
//   content: "CSS is hard",
//   important: true,
// });

// const note2 = new Note({
//   content: "Mongoose makes things easy",
//   important: true,
// });

// Promise.all([note.save(), note1.save(), note2.save()])
//   .then(() => {
//     console.log("all notes saved!");
//     mongoose.connection.close();
//   })
//   .catch((err) => {
//     console.error("Error saving notes:", err.message);
//     mongoose.connection.close();
//   });

Note.find({}).then((result) => {
  result.forEach((note) => {
    console.log(note);
  });
  mongoose.connection.close();
});
