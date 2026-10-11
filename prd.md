# Build AgriSense — An AI-Powered Smart Farming SaaS Platform

## 1. Project Overview

Build a modern, premium, fully responsive AgriTech web application called **AgriSense** that empowers Indian farmers to make smarter, data-driven farming decisions using Artificial Intelligence, IoT-based soil monitoring, crop management, financial planning, and real-time agricultural market information.

AgriSense should help smallholder farmers improve crop productivity, reduce unnecessary expenses, understand soil conditions, plan farming activities, and make better decisions about when and what to grow.

The platform should combine the simplicity of a farmer-friendly mobile application with the capabilities of a professional SaaS analytics dashboard.

**Important:** Do not create only a landing page or static UI prototype. Build a functional web application with working navigation, interactive dashboards, forms, data visualizations, authentication, and backend integration wherever possible.

## 2. Target Audience

- Small and medium-scale farmers in India.
- Farmers who want to monitor soil health and crop conditions.
- Farmers looking for AI-assisted crop recommendations.
- Farmers who need help estimating cultivation expenses and profits.
- Farmers who want to compare agricultural market prices.
- Agricultural advisors and administrators managing farming data.

Design the platform for users with varying levels of digital literacy. Keep the interface intuitive, readable, accessible, and easy to navigate.

## 3. Technology Stack

Use the following technologies where supported by the development environment:

- Frontend: React with TypeScript.
- Styling: Tailwind CSS.
- UI components: shadcn/ui or an equivalent consistent component system.
- Icons: Lucide React.
- Charts: Recharts.
- Backend: Node.js with a suitable API framework.
- Database: PostgreSQL or the platform's supported persistent database.
- Authentication: Secure email and password authentication.
- AI integration: Use an available LLM API through secure server-side endpoints.
- Maps: Integrate a suitable mapping library if needed.
- IoT: Create an extensible sensor-data ingestion layer that can later connect to physical ESP32/ESP8266 devices and soil sensors.

If the platform provides a preferred full-stack framework or managed database, use the closest compatible alternative without sacrificing functionality.

Keep API keys and credentials on the server side. Never expose secrets in frontend code.

## 4. Visual Design and Brand Identity

Create a premium, original interface inspired by modern climate-tech, fintech, and agricultural SaaS products.

### Design direction
- Primary color: Deep forest green.
- Secondary color: Fresh leaf green.
- Background: Warm off-white and very light neutral green.
- Text: Dark charcoal and deep green.
- Accent colors: Restrained amber for warnings and blue for water-related metrics.
- Use subtle gradients, clean borders, soft shadows, rounded cards, and generous spacing.
- Use modern typography such as Inter or Manrope.
- Use high-quality agricultural imagery only where it supports the experience.
- Include polished loading states, empty states, tooltips, error messages, and success notifications.

Avoid:
- Generic AI-generated dashboard designs.
- Excessive gradients and neon colors.
- Overcrowded cards.
- Excessive animations.
- Emoji as the primary icon system.
- A layout that resembles a basic admin template.
- Fake real-time data presented as actual sensor readings.

The result should look like a product that could be presented to investors, agricultural organizations, and potential customers.

## 5. Public Landing Page

Create an impressive homepage that clearly communicates the AgriSense value proposition.

### Navigation bar
Include:
- AgriSense logo and wordmark.
- Home.
- Features.
- How It Works.
- Market Insights.
- About.
- Login.
- Get Started.

### Hero section
Headline:

**“Smarter Farming Starts with Better Insights.”**

Supporting text:

“Monitor your soil, understand your crops, plan your finances, and make confident farming decisions with AI-powered agricultural intelligence.”

Primary CTA: **Get Started**

Secondary CTA: **Explore Features**

Use a visually compelling agricultural hero section with a real farm image or a custom agricultural illustration. Include a small preview of the product dashboard.

### Key value propositions
Present four benefits:
1. Understand your soil health.
2. Get personalized AI farming guidance.
3. Plan expenses and estimate profits.
4. Make informed decisions using market prices.

### How It Works
Explain the user journey:
1. Register your farm.
2. Enter crop and soil details or connect an IoT sensor.
3. Analyze farm conditions.
4. Receive actionable recommendations.
5. Track progress and improve farming decisions.

### Additional homepage sections
- Core features.
- Soil monitoring preview.
- AI crop advisory preview.
- Financial planning preview.
- Market insights preview.
- Benefits for smallholder farmers.
- FAQ.
- Footer with contact, privacy, terms, and support links.

## 6. Authentication and Onboarding

Implement functional authentication.

### Authentication pages
- Sign up.
- Login.
- Forgot password.
- Logout.

Validate forms and display helpful errors.

### Farm onboarding wizard
After registration, guide the user through a multi-step onboarding process.

Collect:
- Full name.
- Preferred language.
- State and district.
- Farm name.
- Farm size and measurement unit.
- Soil type, if known.
- Irrigation method.
- Crop currently being cultivated.
- Sowing date, if applicable.
- Available IoT sensors, if any.

Support Indian states and districts through appropriate selectable fields where feasible.

Allow users to skip optional fields and update farm information later.

Save the completed onboarding information in the database.

## 7. Farmer Dashboard

Create the main authenticated dashboard with a collapsible sidebar.

### Sidebar navigation
- Overview.
- My Farm.
- Soil Monitoring.
- AI Crop Advisor.
- Crop Management.
- Financial Planner.
- Market Prices.
- Reports.
- Settings.

### Dashboard overview
Display:
- Welcome message with the user's name.
- Current farm and selected crop.
- Soil moisture.
- Soil pH.
- Soil temperature.
- Electrical conductivity (EC), if supported.
- Nitrogen, phosphorus, and potassium (NPK), if supported by the connected sensors.
- Current weather, when a reliable weather API is configured.
- Crop growth stage.
- Upcoming farming activities.
- Recent soil readings.
- Recent AI recommendations.
- Financial overview.
- Relevant market-price highlights.

Use meaningful charts to display soil readings, crop progress, expenses, and income.

Allow the user to choose a farm and filter data by date range.

**Data integrity requirement:** Clearly label demonstration data as sample or simulated. Never imply that a farm has a connected sensor or that a measurement is live unless a real data source confirms it.

## 8. IoT Soil Monitoring

This is one of the most important features of AgriSense.

Build a dedicated Soil Monitoring module that can eventually integrate with physical soil-monitoring hardware.

### Sensor dashboard
Display:
- Soil moisture percentage.
- Soil temperature in °C.
- Soil pH.
- Electrical conductivity, when available.
- NPK values, when supported.
- Sensor status.
- Last updated timestamp.
- Historical readings.
- Threshold alerts.

### Sensor management
Allow users to:
- Register a sensor.
- Give the sensor a name.
- Associate it with a farm or field.
- View its unique device identifier.
- View connection status.
- Inspect incoming readings.
- Review historical measurements.
- Configure supported alert thresholds.
- Remove or deactivate a sensor.

### Sensor integration architecture
Design backend endpoints for authenticated devices to submit readings.

Example data structure:

{
  "deviceId": "AS-SENSOR-001",
  "soilMoisture": 34.5,
  "soilTemperature": 27.2,
  "soilPH": 6.4,
  "timestamp": "ISO-8601 timestamp"
}

The actual implementation should validate incoming payloads, authenticate devices, store readings, and associate readings with the correct farm.

Use polling, server-sent events, or WebSockets if supported for updating the dashboard.

For the initial version, include a clearly identified simulator that generates plausible test readings. Keep simulated readings separate from real sensor data.

Do not assume that every low-cost sensor can measure pH, NPK, or EC accurately. Display only measurements that the registered hardware actually supports.

## 9. AI Crop Advisor

Build an interactive AI-powered agricultural advisory module.

### User inputs
Allow users to select or enter:
- Crop.
- Location.
- Soil type.
- Soil moisture.
- Soil pH.
- Temperature.
- Irrigation method.
- Growth stage.
- Sowing date.
- Observed crop symptoms.
- Optional uploaded crop image.

### AI-generated recommendations
Generate structured advice containing:
- Summary of the current situation.
- Soil suitability.
- Irrigation recommendations.
- Fertilizer guidance.
- Crop-care recommendations.
- Potential risks.
- Suggested next steps.
- Estimated timeframe for the next action.
- Confidence or limitations where appropriate.

Recommendations should be tailored to the user's inputs and distinguish measured facts from assumptions.

Provide an option to save recommendations and review previous advice.

Include a conversational interface where farmers can ask follow-up questions.

### AI safety and reliability
- Never invent sensor readings, weather observations, or market prices.
- Clearly distinguish general agricultural guidance from locally verified advice.
- Avoid presenting pesticide dosages or chemical applications as universally applicable.
- Recommend consulting qualified local agricultural experts for high-risk crop-health decisions.
- If no AI API key is configured, provide a clearly labelled demo mode rather than pretending to make live AI calls.
- Keep model API keys secure on the backend.

## 10. Crop Management

Create a crop management module that lets farmers manage multiple fields and crop cycles.

Features:
- Add, edit, and archive fields.
- Record crop type and variety.
- Record sowing and expected harvest dates.
- Track crop growth stages.
- Add farming activities.
- Record irrigation and fertilizer applications.
- Schedule reminders.
- Record pest or disease observations.
- Track expected and actual harvest yield.

Include a timeline view for each crop cycle.

Provide a calendar for upcoming tasks such as irrigation, fertilization, inspections, and harvest preparation.

Allow farmers to mark activities as completed.

## 11. Financial Planner

Build a practical farming finance module.

### Expense tracking
Allow users to add:
- Seeds.
- Fertilizers.
- Pesticides.
- Labour.
- Irrigation.
- Equipment.
- Transportation.
- Electricity and fuel.
- Other expenses.

Each expense should include an amount, date, category, optional notes, and associated crop or field.

### Income tracking
Allow users to record:
- Harvest quantity.
- Selling price per unit.
- Total sales revenue.
- Other farming income.

### Financial analytics
Calculate and display:
- Total cultivation cost.
- Estimated revenue.
- Actual revenue.
- Estimated profit.
- Actual profit.
- Cost per acre.
- Break-even selling price.
- Expense distribution.
- Crop-wise profitability.

Use transparent formulas and distinguish estimates from recorded transactions.

For example:

Estimated profit = Estimated revenue − Estimated cultivation expenses.

Allow the user to select a crop cycle and export a financial summary.

Use INR (₹) as the default currency and support acres and hectares.

## 12. Agricultural Market Prices

Build a market information module for Indian agricultural commodities.

Features:
- Search by crop or commodity.
- Filter by state, district, and market.
- Display market name.
- Commodity and variety.
- Minimum price.
- Maximum price.
- Modal or representative price, depending on source availability.
- Unit of measurement.
- Date of the price report.
- Source of the information.

Use a reliable official data provider, such as an available Agmarknet or Government of India agricultural market-data source, where accessible.

Create a configurable backend integration for market-price data.

If a live data provider is unavailable, show clearly labelled sample data and explain that it is not current market information.

Do not fabricate real-time prices or present old data as today's prices.

Provide price-history charts when historical data is available.

Include a comparison view so farmers can compare prices across available markets.

## 13. Weather and Farming Alerts

Create a weather section that can connect to a reliable weather API.

Where supported, display:
- Current temperature.
- Rainfall probability.
- Humidity.
- Wind.
- Short-term forecast.
- Weather-related farming alerts.

Use the farm's selected location and clearly show the last update time.

Generate alerts for configurable soil thresholds, sensor disconnection, and relevant weather conditions.

Keep sensor alerts distinct from weather alerts and AI-generated advisory notifications.

## 14. Reports and Data Export

Create a reports module with:
- Soil health history.
- Crop performance.
- Farming activity history.
- Expense and revenue summaries.
- Sensor history.
- AI recommendation history.

Support CSV export and printable reports.

Where practical, allow PDF generation.

Use filters for farm, field, crop cycle, and date range.

## 15. User Profile and Settings

Include:
- Personal profile.
- Farm details.
- Language preferences.
- Measurement units.
- Notification settings.
- Password management.
- Account management.
- Privacy and data controls.

Design the application so additional Indian languages can be introduced later. Keep the UI text structured for localization.

## 16. Database Design

Create an appropriate relational database schema with relationships between:

- Users.
- Farms.
- Fields.
- Crop cycles.
- Sensor devices.
- Sensor readings.
- Crop activities.
- Expenses.
- Income records.
- AI recommendations.
- Market-price records or cached results.
- Notifications.
- User preferences.

Use proper primary keys, foreign keys, timestamps, validation, and indexes where appropriate.

Ensure users can only access farms and records they are authorized to view.

Implement secure backend authorization, not just frontend route protection.

## 17. API and Backend Requirements

Implement functional API endpoints or equivalent server actions for:
- Authentication.
- Farm creation and management.
- Field and crop management.
- Sensor registration.
- Sensor readings ingestion and retrieval.
- Financial record creation and analytics.
- AI advisory requests.
- Market-price retrieval.
- Notifications.
- Report generation.

Add input validation, appropriate error handling, and useful logging.

Protect sensor-ingestion endpoints against unauthorized submissions and validate device credentials.

Use environment variables for database connections, API keys, and other secrets.

## 18. Responsive Design

The application must work properly on:
- Desktop.
- Laptop.
- Tablet.
- Mobile phones.

On desktop, use a clean sidebar-based dashboard.

On mobile, use a responsive navigation drawer or mobile-friendly navigation.

Charts, tables, and forms must adapt to small screens without horizontal overflow.

Prioritize readable text, large touch targets, and clear actions for farmers who primarily use smartphones.

## 19. Functional Requirements and Testing

Do not stop after generating the homepage.

Implement the following working flows:

1. A new user registers and creates a farm.
2. The user reaches the dashboard.
3. The user adds a field and a crop cycle.
4. The user registers a simulated IoT device.
5. The simulator generates sample sensor readings.
6. The dashboard displays readings and historical charts.
7. The user requests AI crop advice using farm information.
8. The user adds expenses and income.
9. The application calculates profit and expense summaries.
10. The user searches for agricultural market prices.
11. The user saves farming activities and marks them complete.
12. The user exports available farm reports.
13. The user updates profile and settings.

Create sample accounts or a safe demo-data setup for evaluating the application.

Ensure demo data is isolated from real user records.

Add useful empty states for accounts that have no farms, sensors, crops, or financial records yet.

Test form validation, navigation, API errors, responsive layouts, and the principal user journeys.

## 20. Development Priorities

Build the application in this order:

**Phase 1 — Core experience**
- Premium landing page.
- Authentication.
- Farm onboarding.
- Dashboard.
- Farm and crop management.
- Financial planner.

**Phase 2 — Intelligence**
- IoT sensor simulator.
- Sensor monitoring and charts.
- AI Crop Advisor.
- Market-price integration.
- Weather integration.

**Phase 3 — Production readiness**
- Reports and exports.
- Notifications.
- Security and authorization.
- Responsive refinement.
- Error handling.
- Testing and deployment preparation.

Prioritize a complete, usable core experience over numerous unfinished features.

## 21. Final Deliverable

Deliver a working AgriSense web application with:

- A polished landing page.
- A functional authenticated dashboard.
- A persistent database.
- Working farm and crop management.
- Functional financial calculations.
- An extensible IoT monitoring system.
- An AI advisory workflow.
- A market-price module with reliable source attribution.
- Responsive desktop and mobile layouts.
- Clear demo-data labels.
- A clean and maintainable codebase.

Provide setup instructions, environment-variable documentation, database migration or setup instructions, and instructions for running the project locally and deploying it.

**Final instruction:** Before finishing, run the application, test the main user journeys, resolve build errors, and verify that every visible button and navigation item either performs its intended action or is clearly marked as unavailable. Do not claim an integration is live unless it has been configured and tested.
## 22. Government of India Agricultural Data Integration — Mandatory Requirement

AgriSense must prioritize official, current, and verifiable agricultural data published by the Government of India. Government data integration is a core product requirement, not an optional future enhancement.

### A. Live Mandi Prices — Agmarknet / data.gov.in

Integrate the official Government of India agricultural market-price dataset:

- Official Agmarknet portal: https://agmarknet.gov.in/
- Government Open Data Platform: https://www.data.gov.in/
- Current Daily Price of Various Commodities from Various Markets (Mandi): https://www.data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi

Use the official data.gov.in API when a suitable API resource is available. Obtain the relevant resource identifier and API key from the official platform as required. If Agmarknet 2.0 provides an accessible and authorized API for the required data, implement that integration as well.

Do not assume that every dataset has an unrestricted API. Verify the API endpoint, authentication requirements, response format, access permissions, and usage restrictions before implementing it.

### B. Cover All Available Agricultural Commodities

Create a dynamic commodity catalogue populated from the official data source rather than a manually hardcoded list.

Support every crop and agricultural commodity available through the connected data sources, subject to actual source coverage. This should include, where available:

- Cereals and millets: rice, wheat, maize, ragi, jowar and other grains.
- Pulses: tur, urad, moong, gram and other pulses.
- Oilseeds: groundnut, soybean, sunflower, mustard and other oilseeds.
- Vegetables: tomato, onion, potato, chilli, brinjal, cabbage and other vegetables.
- Fruits: banana, mango, grapes, apple, pomegranate and other fruits.
- Spices and plantation crops.
- Commercial crops and other commodities traded in registered agricultural markets.

This list is illustrative, not exhaustive. Do not claim coverage for a commodity unless it is available in the underlying source.

Automatically retrieve available states, districts, mandis, commodities, varieties, grades, and units from the data provider wherever possible.

### C. Mandi Price Information

For each available commodity-market record, display:

- Commodity and variety.
- State and district.
- Mandi/APMC name.
- Minimum wholesale price.
- Maximum wholesale price.
- Modal wholesale price.
- Price unit, such as ₹ per quintal, as reported by the source.
- Market arrival quantity, if available.
- Reporting date.
- Last successful data refresh.
- Original government data source.

Allow farmers to search by commodity, select a state and district, compare multiple mandis, filter by date, and inspect historical prices where the source supports them.

Use INR formatting throughout the application.

Do not combine prices with different units without normalization. Clearly identify wholesale prices and do not misrepresent them as retail prices or guaranteed prices that a farmer will receive.

### D. Current Data and Reliability

Fetch the latest available records from the source and preserve the original reporting date. Refresh data on a configurable schedule and when a user requests an update, subject to API limits and source availability.

Implement:
- Server-side API integration.
- Caching to reduce unnecessary requests.
- Pagination for large datasets.
- Retry and timeout handling.
- API rate-limit handling.
- Data validation and duplicate prevention.
- Graceful handling of missing or delayed records.
- A visible last-updated timestamp.

If today's data is unavailable, display the most recent available record and its actual reporting date. Never label yesterday's or older data as today's prices.

If the API is unavailable or credentials have not been configured, show a clear notice and, where appropriate, the last successfully retrieved records with their dates. Do not silently replace official data with invented values.

### E. Government Schemes, MSP, and Agricultural Reference Data

Where official datasets and APIs are available, integrate additional relevant information from Government of India sources, including:

- Minimum Support Prices (MSP) announced for applicable crops and marketing seasons.
- Relevant agricultural schemes and farmer-benefit programmes.
- Official crop-production statistics.
- Government-published crop calendars and agricultural guidance.
- Soil-health and fertilizer guidance from appropriate official sources.
- Official weather observations or forecasts where accessible through authorized government services.

Potential sources include the Ministry of Agriculture and Farmers Welfare, the Directorate of Marketing and Inspection, Agmarknet, data.gov.in, the Commission for Agricultural Costs and Prices (CACP), the India Meteorological Department (IMD), and other relevant official departments.

Use the correct source for each type of information. MSP is not the same as the prevailing mandi price, and not every crop or variety is necessarily covered by an MSP announcement.

For MSP information, show the applicable crop, season, marketing year, official announcement date, unit, and source. Do not imply that every farmer is guaranteed to sell at MSP.

For government schemes, display eligibility conditions, benefits, application information, and official source links only when verified. Clearly flag information that may have changed.

### F. AI-Powered Market Intelligence

Use official market-price history, where sufficient data is available, to generate useful insights:

- Recent price movement.
- Comparison of available nearby mandis.
- Historical high and low prices for a selected period.
- Market arrival trends.
- Possible selling-location comparisons.
- Historical seasonal patterns, when supported by adequate data.

Clearly separate observed historical data from AI-generated interpretations and forecasts. Explain the period and data used for each insight.

Do not guarantee future prices or promise that AI predictions will be accurate.

### G. Technical Implementation and Acceptance Criteria

Build a reusable agricultural data integration service so all application modules use consistent, validated source data.

Keep API credentials in environment variables or secure server-side configuration. Never expose API keys in browser code or commit secrets to version control.

Document all configured providers, endpoints, required credentials, data-refresh schedules, and setup instructions.

Before declaring this feature complete:
1. Successfully retrieve data from at least one configured official market-price source.
2. Verify that displayed prices match the source response.
3. Verify commodity, market, unit, and reporting-date filters.
4. Test API failures and stale-data handling.
5. Show the official source and last-updated date to the user.
6. Demonstrate that additional commodities are loaded dynamically rather than being limited to a few hardcoded examples.

If an API requires registration or a key, explain exactly what must be configured. Do not claim that a government API is connected until a real request has succeeded.