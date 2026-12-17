

import { useEffect, useMemo, useState } from "react";

import "./App.css";

const CSV_PATH = "/data/cropbridge_agmarknet_prices_cleaned.csv";

const API_URL = "http://127.0.0.1:5000";

// Reuse the CSV request and parsed rows across component remounts.
let csvCachePromise = null;

function loadCSVData() {
  if (!csvCachePromise) {
    csvCachePromise = fetch(CSV_PATH)
      .then((response) => {
        if (!response.ok) {
          throw new Error("CSV file not found inside public/data.");
        }
        return response.text();
      })
      .then((text) => {
        const rows = parseCSV(text);

        if (!rows.length) {
          throw new Error("The CSV file is empty or invalid.");
        }

        return rows;
      })
      .catch((error) => {
        csvCachePromise = null;
        throw error;
      });
  }

  return csvCachePromise;
}

function parseCSV(text) {

  const lines = [];

  let row = [];

  let cell = "";

  let quotes = false;

  for (let i = 0; i < text.length; i++) {

    const char = text[i];

    const next = text[i + 1];

    if (char === '"' && quotes && next === '"') {

      cell += '"';

      i++;

    } else if (char === '"') {

      quotes = !quotes;

    } else if (char === "," && !quotes) {

      row.push(cell.trim());

      cell = "";

    } else if ((char === "\n" || char === "\r") && !quotes) {

      if (char === "\r" && next === "\n") i++;

      row.push(cell.trim());

      if (row.some(Boolean)) lines.push(row);

      row = [];

      cell = "";

    } else {

      cell += char;

    }

  }

  if (cell.length || row.length) {

    row.push(cell.trim());

    if (row.some(Boolean)) lines.push(row);

  }

  if (!lines.length) return [];

  const headers = lines[0].map((value) =>

    value.replace(/^\uFEFF/, "").trim()

  );

  return lines.slice(1).map((values) => {

    const item = {};

    headers.forEach((header, index) => {

      item[header] = values[index] ?? "";

    });

    return item;

  });

}

function normalize(value) {

  return String(value ?? "")

    .toLowerCase()

    .replace(/[^a-z0-9]+/g, "_")

    .replace(/^_|_$/g, "");

}

function findColumn(columns, candidates) {

  for (const candidate of candidates) {

    const match = columns.find(

      (column) => normalize(column) === normalize(candidate)

    );

    if (match) return match;

  }

  return null;

}

function getNumber(value) {

  if (value === null || value === undefined || String(value).trim() === "") {

    return null;

  }

  const number = Number(String(value).replace(/[,₹\s]/g, ""));

  return Number.isFinite(number) ? number : null;

}

function formatRupees(value) {

  if (value === null || value === undefined || !Number.isFinite(value)) {

    return "Not available";

  }

  return `₹${value.toLocaleString("en-IN", {

    minimumFractionDigits: 2,

    maximumFractionDigits: 2,

  })}`;

}

function App() {

  const [crop, setCrop] = useState("Rice");

  const [quantity, setQuantity] = useState("100");

  const [location, setLocation] = useState("");

  const [detectedLocation, setDetectedLocation] = useState("");

  const [locationLoading, setLocationLoading] = useState(false);

  const [csvData, setCsvData] = useState([]);

  const [csvLoading, setCsvLoading] = useState(true);

  const [csvError, setCsvError] = useState("");

  const [message, setMessage] = useState("");

  const [predictedPrice, setPredictedPrice] = useState(null);

  const [predictionLoading, setPredictionLoading] = useState(false);

  const [predictionError, setPredictionError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        setCsvLoading(true);
        setCsvError("");

        const rows = await loadCSVData();

        if (!cancelled) {
          setCsvData(rows);
        }
      } catch (error) {
        if (!cancelled) {
          setCsvError(error.message || "Unable to load crop data.");
        }
      } finally {
        if (!cancelled) {
          setCsvLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);

  const columns = useMemo(

    () => (csvData.length ? Object.keys(csvData[0]) : []),

    [csvData]

  );

  const columnMap = useMemo(

    () => ({

      group: findColumn(columns, ["commodity_group", "crop_group", "group"]),

      commodity: findColumn(columns, [

        "commodity",

        "crop",

        "crop_name",

        "commodity_name",

      ]),

      msp: findColumn(columns, [

        "msp_rs_per_quintal_2026_27",

        "msp",

        "minimum_support_price",

        "msp_rs_per_quintal",

      ]),

      todayPrice: findColumn(columns, [

        "price_rs_per_quintal_2026_10_22",

        "price_rs_per_quintal_today",

        "today_price",

        "modal_price",

        "price",

      ]),

      yesterdayPrice: findColumn(columns, [

        "price_rs_per_quintal_2026_10_21",

        "yesterday_price",

        "previous_price",

      ]),

      previousPrice: findColumn(columns, [

        "price_rs_per_quintal_2026_10_20",

        "previous_day_price",

      ]),

      arrival: findColumn(columns, [

        "arrival_metric_tonnes_2026_10_22",

        "arrival_metric_tonnes",

        "arrival_tonnes",

        "arrivals",

      ]),

      previousArrival: findColumn(columns, [

        "arrival_metric_tonnes_2026_10_20",

      ]),

    }),

    [columns]

  );

  const cropOptions = useMemo(() => {

    if (!columnMap.commodity) {

      return ["Rice", "Wheat", "Maize", "Cotton", "Groundnut"];

    }

    const options = [

      ...new Set(

        csvData

          .map((row) => row[columnMap.commodity]?.trim())

          .filter(Boolean)

      ),

    ];

    return options.sort((a, b) => a.localeCompare(b));

  }, [csvData, columnMap.commodity]);

  const selectedCropRows = useMemo(

    () =>

      columnMap.commodity

        ? csvData.filter(

            (row) =>

              normalize(row[columnMap.commodity]) === normalize(crop)

          )

        : [],

    [csvData, columnMap.commodity, crop]

  );

  const priceInsights = useMemo(

    () =>

      selectedCropRows.map((row, index) => ({

        id: `${crop}-${index}`,

        group: columnMap.group ? row[columnMap.group] : "—",

        commodity: columnMap.commodity

          ? row[columnMap.commodity]

          : crop,

        msp: columnMap.msp ? getNumber(row[columnMap.msp]) : null,

        today: columnMap.todayPrice

          ? getNumber(row[columnMap.todayPrice])

          : null,

        yesterday: columnMap.yesterdayPrice

          ? getNumber(row[columnMap.yesterdayPrice])

          : null,

        previous: columnMap.previousPrice

          ? getNumber(row[columnMap.previousPrice])

          : null,

        arrival: columnMap.arrival

          ? getNumber(row[columnMap.arrival])

          : null,

        previousArrival: columnMap.previousArrival

          ? getNumber(row[columnMap.previousArrival])

          : null,

      })),

    [selectedCropRows, columnMap, crop]

  );

  const currentPrice = useMemo(() => {

    const prices = priceInsights

      .map((item) => item.today)

      .filter((value) => value !== null && value > 0);

    return prices.length

      ? prices.reduce((sum, value) => sum + value, 0) / prices.length

      : null;

  }, [priceInsights]);

  const estimatedValue = useMemo(() => {

    const qty = getNumber(quantity);

    if (currentPrice === null || qty === null || qty <= 0) return null;

    return (currentPrice * qty) / 100;

  }, [currentPrice, quantity]);

  function detectLocation() {

    setMessage("");

    if (!navigator.geolocation) {

      setMessage("Location detection is not supported by this browser.");

      return;

    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(

      async ({ coords }) => {

        try {

          const url =

            `https://nominatim.openstreetmap.org/reverse?format=jsonv2` +

            `&lat=${coords.latitude}&lon=${coords.longitude}`;

          const response = await fetch(url);

          if (!response.ok) throw new Error("Could not retrieve place name.");

          const data = await response.json();

          const address = data.address || {};

          const place =

            address.village ||

            address.town ||

            address.city ||

            address.suburb ||

            address.county ||

            address.state_district ||

            address.state ||

            "Location detected";

          const result = [place, address.state]

            .filter(Boolean)

            .filter((value, index, array) => array.indexOf(value) === index)

            .join(", ");

          setLocation(result);

          setDetectedLocation(result);

          setMessage("Your location has been detected.");

        } catch {

          setMessage(

            "Location was detected, but its name could not be retrieved. Enter it manually."

          );

        } finally {

          setLocationLoading(false);

        }

      },

      () => {

        setLocationLoading(false);

        setMessage(

          "Location permission was denied or unavailable. Please enter your location manually."

        );

      },

      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }

    );

  }

  function handleSubmit(event) {

    event.preventDefault();

    setMessage("");

    const qty = getNumber(quantity);

    if (!crop) {

      setMessage("Please select a crop.");

    } else if (qty === null || qty <= 0) {

      setMessage("Enter a valid quantity greater than zero.");

    } else if (!location.trim()) {

      setMessage("Enter your location or use Detect My Location.");

    } else if (currentPrice === null) {

      setMessage("No price data is available for this crop in the CSV.");

    } else {

      setMessage(

        `Estimate calculated for ${qty.toLocaleString("en-IN")} kg of ${crop} near ${location}.`

      );

    }

  }

  async function handleAIPrediction() {

    setPredictionError("");

    setPredictedPrice(null);

    const item = priceInsights[0];

    if (!item) {

      setPredictionError("No data is available for this crop.");

      return;

    }

    if (item.yesterday === null || item.msp === null) {

      setPredictionError("The selected crop is missing price or MSP data.");

      return;

    }

    const previousPrice = item.previous ?? item.yesterday;

    const previousArrival = item.previousArrival ?? 0;

    setPredictionLoading(true);

    try {

      const response = await fetch(`${API_URL}/predict`, {

        method: "POST",

        headers: { "Content-Type": "application/json" },

        body: JSON.stringify({

          previous_price: item.yesterday,

          price_two_days_ago: previousPrice,

          previous_arrival: previousArrival,

          msp: item.msp,

        }),

      });

      const data = await response.json();

      if (!response.ok) {

        throw new Error(data.error || "Prediction failed.");

      }

      if (

        data.predicted_price === null ||

        data.predicted_price === undefined ||

        !Number.isFinite(Number(data.predicted_price))

      ) {

        throw new Error("The AI server returned an invalid prediction.");

      }

      setPredictedPrice(Number(data.predicted_price));

      if (item.previous === null || item.previousArrival === null) {

        setPredictionError(

          "Warning: Some market data is missing. Fallback values were used, so this estimate may be unreliable."

        );

      }

    } catch (error) {

      setPredictionError(

        error.message ||

          "Could not connect to Flask. Make sure the AI server is running."

      );

    } finally {

      setPredictionLoading(false);

    }

  }

  const displayedRows = priceInsights.slice(0, 10);

  const validQuantity = getNumber(quantity);

  const priceDifference =

    currentPrice === null ? null : predictedPrice - currentPrice;

  const percentageDifference =

    currentPrice === null || currentPrice === 0

      ? null

      : (priceDifference / currentPrice) * 100;

  return (

    <div className="app">

      <nav className="navbar">

        <a className="brand" href="#home" aria-label="CropBridge AI home">

          <span className="brand-icon">🌱</span>

          <span>CropBridge <strong>AI</strong></span>

        </a>

        <div className="nav-links">

          <a href="#home">Home</a>

          <a href="#benefits">Benefits</a>

          <a href="#price-insights">Crop Prices</a>

          <a href="#estimate" className="nav-cta">Get Estimate</a>

        </div>

      </nav>

      <main>

        <section className="hero" id="home">

          <div className="hero-content">

            <span className="eyebrow">SMARTER FARMING. BETTER DECISIONS.</span>

            <h1>

              Empowering Farmers with{" "}

              <span>AI-Powered Crop Price Insights</span>

            </h1>

            <p>

              CropBridge AI helps farmers explore crop prices, estimate the

              value of their harvest, and make more informed selling decisions

              using available market data.

            </p>

            <div className="hero-actions">

              <a href="#estimate" className="primary-button">

                Estimate Crop Value <span>→</span>

              </a>

              <a href="#price-insights" className="secondary-button">

                Explore Crop Prices

              </a>

            </div>

            <div className="hero-points">

              <span>✓ Data-based insights</span>

              <span>✓ Simple price estimates</span>

              <span>✓ Farmer-friendly interface</span>

            </div>

          </div>

          <div className="hero-visual">

            <div className="hero-image-card">

              <div className="hero-image-overlay">

                <span className="image-label">CROPBRIDGE AI</span>

                <h2>Growing a smarter agricultural future.</h2>

              </div>

            </div>

            <div className="floating-card floating-card-top">

              <span className="floating-icon">🌾</span>

              <div>

                <strong>Crop Insights</strong>

                <small>Explore available market data</small>

              </div>

            </div>

            <div className="floating-card floating-card-bottom">

              <span className="floating-icon">📊</span>

              <div>

                <strong>Value Estimation</strong>

                <small>Estimate your harvest value</small>

              </div>

            </div>

          </div>

        </section>

        <section className="benefits-section" id="benefits">

          <div className="section-heading">

            <span className="eyebrow">WHY CROPBRIDGE AI?</span>

            <h2>Helping Farmers Make Informed Decisions</h2>

            <p>

              Understand available crop prices and estimate your harvest value

              in one simple place.

            </p>

          </div>

          <div className="benefit-grid">

            <article className="benefit-card">

              <div className="benefit-icon">📈</div>

              <h3>Crop Price Insights</h3>

              <p>View crop price information available in the loaded dataset.</p>

            </article>

            <article className="benefit-card">

              <div className="benefit-icon">🧮</div>

              <h3>Harvest Value Estimate</h3>

              <p>Calculate an indicative value using the available crop price.</p>

            </article>

            <article className="benefit-card">

              <div className="benefit-icon">📍</div>

              <h3>Location Support</h3>

              <p>Enter your location or allow your browser to detect it.</p>

            </article>

          </div>

        </section>

        <section className="estimate-section" id="estimate">

          <div className="estimate-intro">

            <span className="eyebrow">HARVEST VALUE CALCULATOR</span>

            <h2>Estimate Your Crop Value</h2>

            <p>

              Choose a crop, enter your harvest quantity, and provide your

              location to calculate an indicative value.

            </p>

            <div className="estimate-note">

              <span>💡</span>

              <p>

                The standard estimate uses the available CSV price. The AI

                prediction is experimental and is not a guaranteed selling price.

              </p>

            </div>

          </div>

          <form className="estimate-form" onSubmit={handleSubmit}>

            <div className="form-title">

              <span className="form-title-icon">🌿</span>

              <div>

                <h3>Crop Details</h3>

                <p>Enter your harvest information below.</p>

              </div>

            </div>

            <label htmlFor="crop">Select Crop</label>

            <select

              id="crop"

              value={crop}

              onChange={(event) => {

                setCrop(event.target.value);

                setPredictedPrice(null);

                setPredictionError("");

                setMessage("");

              }}

            >

              {cropOptions.map((option) => (

                <option value={option} key={option}>{option}</option>

              ))}

            </select>

            <label htmlFor="quantity">Harvest Quantity (kg)</label>

            <input

              id="quantity"

              type="number"

              min="1"

              step="any"

              placeholder="Enter quantity in kilograms"

              value={quantity}

              onChange={(event) => setQuantity(event.target.value)}

              required

            />

            <label htmlFor="location">Your Location</label>

            <div className="location-input-row">

              <input

                id="location"

                type="text"

                placeholder="Enter village, town or district"

                value={location}

                onChange={(event) => setLocation(event.target.value)}

                required

              />

              <button

                type="button"

                className="location-button"

                onClick={detectLocation}

                disabled={locationLoading}

              >

                {locationLoading ? "Detecting..." : "📍 Detect"}

              </button>

            </div>

            {detectedLocation && location === detectedLocation && (

              <p className="location-hint">

                Detected location: {detectedLocation}

              </p>

            )}

            <button type="submit" className="primary-button submit-button">

              Calculate Crop Value <span>→</span>

            </button>

            {message && (

              <p className="status-message" role="status">{message}</p>

            )}

            {estimatedValue !== null && (

              <div className="estimate-result">

                <span>Estimated Harvest Value</span>

                <strong className="standard-price">

                  {formatRupees(estimatedValue)}

                </strong>

                <p>

                  Based on an average price of {formatRupees(currentPrice)} per

                  quintal.

                </p>

                <small>

                  Calculation: quantity in kg ÷ 100 × price per quintal.

                </small>

              </div>

            )}

            <div className="ai-prediction-panel">

              <h3>AI Crop Price Prediction</h3>

              <p>

                Use the trained machine-learning model to estimate the crop

                price from the available dataset.

              </p>

              <button

                type="button"

                className="primary-button submit-button"

                onClick={handleAIPrediction}

                disabled={predictionLoading || csvLoading}

              >

                {predictionLoading ? "Predicting..." : "Predict Crop Price with AI"}

              </button>

              {predictionError && (

                <p className="status-message" role="alert" aria-live="polite">

                  {predictionError}

                </p>

              )}

              {predictedPrice !== null && (

                <div className="estimate-result ai-result-card">

                  <span>AI Estimated Crop Price</span>

                  <strong className="ai-price">

                    {formatRupees(predictedPrice)} / quintal

                  </strong>

                  <div className="prediction-comparison">

                    <div className="comparison-item">

                      <span>Latest Recorded Price</span>

                      <strong>{formatRupees(currentPrice)}</strong>

                    </div>

                    <div className="comparison-item">

                      <span>Price Difference</span>

                      <strong

                        className={

                          priceDifference > 0

                            ? "price-up"

                            : priceDifference < 0

                              ? "price-down"

                              : ""

                        }

                      >

                        {priceDifference === null

                          ? "Not available"

                          : `${priceDifference > 0 ? "+" : priceDifference < 0 ? "−" : ""}${formatRupees(Math.abs(priceDifference))}`}

                      </strong>

                    </div>

                    <div className="comparison-item">

                      <span>Percentage Difference</span>

                      <strong

                        className={

                          percentageDifference > 0

                            ? "price-up"

                            : percentageDifference < 0

                              ? "price-down"

                              : ""

                        }

                      >

                        {percentageDifference === null

                          ? "Not available"

                          : `${percentageDifference > 0 ? "+" : ""}${percentageDifference.toFixed(2)}%`}

                      </strong>

                    </div>

                  </div>

                  <div className="ai-harvest-value">

                    <span>Estimated Harvest Value</span>

                    <strong>

                      {validQuantity !== null && validQuantity > 0

                        ? formatRupees((validQuantity * predictedPrice) / 100)

                        : "Enter a valid quantity"}

                    </strong>

                    <small>

                      Based on {validQuantity && validQuantity > 0

                        ? validQuantity.toLocaleString("en-IN")

                        : "0"} kg of {crop}.

                    </small>

                  </div>

                  <small className="prediction-disclaimer">

                    Experimental AI estimate based on limited historical data.

                    This is not a guaranteed future market price.

                  </small>

                </div>

              )}

            </div>

          </form>

        </section>

        <section className="price-section" id="price-insights">

          <div className="section-heading">

            <span className="eyebrow">MARKET DATASET</span>

            <h2>Crop Price Insights</h2>

            <p>

              Crop price information loaded from your Agmarknet CSV dataset.

              Values depend on the records available in that file.

            </p>

          </div>

          {csvLoading && (

            <div className="data-message">

              <span className="loading-spinner" />

              Loading crop price data...

            </div>

          )}

          {!csvLoading && csvError && (

            <div className="data-error" role="alert">

              <strong>Unable to load crop prices</strong>

              <p>{csvError}</p>

              <p>

                Confirm the file is at{" "}

                <code>public/data/cropbridge_agmarknet_prices_cleaned.csv</code>.

              </p>

            </div>

          )}

          {!csvLoading && !csvError && (

            <>

              <div className="data-summary">

                <div className="summary-card">

                  <span>Records loaded</span>

                  <strong>{csvData.length.toLocaleString("en-IN")}</strong>

                </div>

                <div className="summary-card">

                  <span>Crop selected</span>

                  <strong>{crop}</strong>

                </div>

                <div className="summary-card">

                  <span>Available price</span>

                  <strong>{formatRupees(currentPrice)}</strong>

                </div>

              </div>

              {!columnMap.commodity && (

                <div className="data-error">

                  <strong>Crop column not identified</strong>

                  <p>Check the CSV column headers.</p>

                  <p>Headers found: {columns.join(", ")}</p>

                </div>

              )}

              {columnMap.commodity && displayedRows.length > 0 && (

                <div className="table-wrapper">

                  <table className="price-table">

                    <thead>

                      <tr>

                        <th>Crop</th>

                        <th>Category</th>

                        <th>Price (₹/quintal)</th>

                        <th>MSP (₹/quintal)</th>

                        <th>Arrival (tonnes)</th>

                      </tr>

                    </thead>

                    <tbody>

                      {displayedRows.map((item) => (

                        <tr key={item.id}>

                          <td><strong>{item.commodity}</strong></td>

                          <td>{item.group || "—"}</td>

                          <td>{formatRupees(item.today)}</td>

                          <td>{formatRupees(item.msp)}</td>

                          <td>

                            {item.arrival === null

                              ? "—"

                              : item.arrival.toLocaleString("en-IN")}

                          </td>

                        </tr>

                      ))}

                    </tbody>

                  </table>

                  {priceInsights.length > displayedRows.length && (

                    <p className="table-note">

                      Showing {displayedRows.length} of {priceInsights.length}{" "}

                      matching records for {crop}.

                    </p>

                  )}

                </div>

              )}

              {columnMap.commodity && displayedRows.length === 0 && (

                <div className="data-message">

                  No records were found for {crop} in this dataset.

                </div>

              )}

              {!columnMap.todayPrice && (

                <p className="table-note">

                  A current-price column was not identified. Check the CSV headers.

                </p>

              )}

            </>

          )}

        </section>

        <section className="disclaimer-section">

          <span>ℹ️</span>

          <p>

            <strong>Important:</strong> Prices and estimates depend on the

            loaded dataset. They may not represent live market prices or the

            exact rate at your nearest mandi. The model was trained on a small

            number of records and has not been validated for accurate future

            forecasting. Missing values may require fallback inputs, reducing

            prediction reliability. Confirm prices with your local market

            before making a selling decision.

          </p>

        </section>

      </main>

      <footer className="footer">

        <a className="brand footer-brand" href="#home">

          <span className="brand-icon">🌱</span>

          <span>CropBridge <strong>AI</strong></span>

        </a>

        <p>Connecting farmers with data-informed crop decisions.</p>

        <span>© {new Date().getFullYear()} CropBridge AI</span>

      </footer>

    </div>

  );

}

export default App;
