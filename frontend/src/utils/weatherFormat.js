export function getWeatherViewModel(weatherSummary, hasWeatherDistrict, copy) {
  const weatherCopy = copy?.weatherSummary;
  if (!weatherCopy) {
    return { status: 'hidden' };
  }

  if (
    weatherSummary &&
    typeof weatherSummary === 'object' &&
    weatherSummary.current &&
    typeof weatherSummary.location === 'string'
  ) {
    const forecast = Array.isArray(weatherSummary.forecast)
      ? weatherSummary.forecast.slice(0, 3)
      : [];
    return {
      status: 'available',
      title: weatherCopy.title,
      sourceBadge: weatherCopy.sourceBadge,
      location: weatherSummary.location,
      currentLabel: weatherCopy.currentLabel,
      forecastLabel: weatherCopy.forecastLabel,
      metrics: [
        {
          label: weatherCopy.tempLabel,
          value: `${weatherSummary.current.temp_c}°C`,
        },
        {
          label: weatherCopy.humidityLabel,
          value: `${weatherSummary.current.humidity_pct}%`,
        },
        {
          label: weatherCopy.rainLabel,
          value: `${weatherSummary.current.precipitation_mm} mm`,
        },
        {
          label: weatherCopy.windLabel,
          value: `${weatherSummary.current.wind_kmh} km/h`,
        },
      ],
      forecast: forecast.map((day) => ({
        date: day.date,
        tempRange: `${day.temp_min_c}–${day.temp_max_c}°C`,
        rainProb: `${weatherCopy.rainProbLabel}: ${day.rain_prob_pct}%`,
        rainMm: `${day.rain_mm} mm`,
      })),
    };
  }

  if (hasWeatherDistrict) {
    return {
      status: 'unavailable',
      message: weatherCopy.unavailableMsg,
    };
  }

  return { status: 'hidden' };
}
