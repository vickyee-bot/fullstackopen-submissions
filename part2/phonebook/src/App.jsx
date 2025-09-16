import { useState, useEffect } from "react";
import phoneBook from "./services/phoneBook";
import Notification from "./components/Notification";

// Filter component
const Filter = ({ filter, handleFilterChange }) => (
  <div>
    filter shown with:
    <input value={filter} onChange={handleFilterChange} />
  </div>
);

// PersonForm component
const PersonForm = ({
  addPerson,
  newName,
  handleNameChange,
  newNumber,
  handleNumberChange,
}) => (
  <form onSubmit={addPerson}>
    <div>
      name: <input value={newName} onChange={handleNameChange} />
    </div>
    <div>
      number: <input value={newNumber} onChange={handleNumberChange} />
    </div>
    <div>
      <button type="submit">add</button>
    </div>
  </form>
);

// Person component (renders single person)
const Person = ({ person, removePhone }) => (
  <p>
    {person.name} {person.number}
    <button onClick={removePhone}>Delete</button>
  </p>
);

// Persons component (renders all people)
const Persons = ({ persons, removePhone }) => (
  <div>
    {persons.map((person) => (
      <Person
        key={person.id}
        person={person}
        removePhone={() => removePhone(person.id)}
      />
    ))}
  </div>
);

// Root App component
const App = () => {
  const [persons, setPersons] = useState([]);
  const [newName, setNewName] = useState("");
  const [newNumber, setNewNumber] = useState("");
  const [filter, setFilter] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    phoneBook.getAll().then((response) => {
      setPersons(response.data);
    });
  }, []);

  const addPerson = (event) => {
    event.preventDefault();
    const personObject = { name: newName, number: newNumber };

    const existingPerson = persons.find(
      (p) => p.name.toLowerCase() === newName.toLowerCase()
    );

    if (existingPerson) {
      if (
        window.confirm(
          `${newName} is already added to phonebook, replace the old number with a new one?`
        )
      ) {
        const changedPerson = { ...existingPerson, number: newNumber };

        phoneBook
          .update(existingPerson.id, changedPerson)
          .then((response) => {
            setPersons(
              persons.map((p) =>
                p.id !== existingPerson.id ? p : response.data
              )
            );
            setMessage(`Updated ${newName}'s number`);
            setTimeout(() => setMessage(""), 5000);
            setNewName("");
            setNewNumber("");
          })
          .catch((error) => {
            setMessage(
              `Information of ${newName} has already been removed from the server`
            );
            setTimeout(() => setMessage(""), 5000);
            setPersons(persons.filter((p) => p.id !== existingPerson.id));
          });
      }
    } else {
      phoneBook.create(personObject).then((response) => {
        setPersons(persons.concat(response.data));
        setMessage(`Added ${newName}`);
        setTimeout(() => setMessage(""), 5000);
        setNewName("");
        setNewNumber("");
      });
    }
  };

  const removePhone = (id) => {
    const person = persons.find((p) => p.id === id);
    if (window.confirm(`Delete ${person.name}?`)) {
      phoneBook
        .remove(id)
        .then(() => {
          setPersons(persons.filter((p) => p.id !== id));
          setMessage(`Deleted ${person.name}`);
          setTimeout(() => setMessage(""), 5000);
        })
        .catch(() => {
          setMessage(
            `Information of ${person.name} has already been removed from the server`
          );
          setTimeout(() => setMessage(""), 5000);
          setPersons(persons.filter((p) => p.id !== id));
        });
    }
  };

  const handleNameChange = (event) => setNewName(event.target.value);
  const handleNumberChange = (event) => setNewNumber(event.target.value);
  const handleFilterChange = (event) => setFilter(event.target.value);

  const personsToShow = persons.filter((person) =>
    person.name.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div>
      <h2>Phonebook</h2>
      <Notification message={message} />
      <Filter filter={filter} handleFilterChange={handleFilterChange} />

      <h3>Add a new</h3>
      <PersonForm
        addPerson={addPerson}
        newName={newName}
        handleNameChange={handleNameChange}
        newNumber={newNumber}
        handleNumberChange={handleNumberChange}
      />

      <h3>Numbers</h3>
      <Persons persons={personsToShow} removePhone={removePhone} />
    </div>
  );
};

export default App;
