const apiKey = "52f4af81218c3748c55e353053614ebb"; 

document.getElementById("getWeather").addEventListener("click", async () => {
  const city = document.getElementById("cityInput").value.trim();
  const display = document.getElementById("weatherDisplay");

  if (!city) {
    display.innerHTML = `<p>❗ Please enter a city.</p>`;
    return;
  }

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    );

    if (!res.ok) {
     
      display.innerHTML = `
        <p>🌐 Couldn't find "${city}". Showing default city: <strong>London</strong>.</p>
      `;
      return getWeatherForCity("London");
    }

    const data = await res.json();
    const temp = data.main.temp;
    const condition = data.weather[0].main;
    const icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    display.innerHTML = `
      <p><strong>${data.name}</strong></p>
      <img src="${icon}" alt="${condition}" />
      <p><strong>${temp}°C</strong> - ${condition}</p>
    `;
  } catch (err) {
    console.error(err);
    display.innerHTML = `<p>⚠️ Error fetching weather. Try again.</p>`;
  }
});

async function getWeatherForCity(city) {
  const display = document.getElementById("weatherDisplay");
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
  );
  const data = await res.json();
  const temp = data.main.temp;
  const condition = data.weather[0].main;
  const icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  display.innerHTML += `
    <p><strong>${data.name}</strong></p>
    <img src="${icon}" alt="${condition}" />
    <p><strong>${temp}°C</strong> - ${condition}</p>
  `;
}
