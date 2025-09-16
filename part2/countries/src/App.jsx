import { useState, useEffect } from "react";
import countryService from "./services/countryService";
import CountryDisplay from "./components/CountryDisplay";

function App() {
  const [countries, setCountries] = useState([]);
  const [filter, setFilter] = useState("");
  const [selectedCountry, setSelectedCountry] = useState(null);

  useEffect(() => {
    countryService.getAll().then((response) => {
      setCountries(response.data);
    });
  }, []);

  const handleFilterChange = (event) => {
    setFilter(event.target.value);
    setSelectedCountry(null);
  };

  const filteredCountries = countries.filter((c) =>
    c.name.common.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <>
      <div>
        find countries
        <input value={filter} onChange={handleFilterChange} />
      </div>

      <CountryDisplay
        countries={filteredCountries}
        selectedCountry={selectedCountry}
        onSelectCountry={setSelectedCountry}
      />
    </>
  );
}

export default App;
