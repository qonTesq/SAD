> ⚠️ **Archived:** This project is now a public archive. It was initially developed during OwlHacks 2025, a hackathon event.

# Septa Accessibility Directory (SAD)

SAD (Septa Accessibility Directory) is a web application built with SvelteKit that provides comprehensive information about SEPTA (Southeastern Pennsylvania Transportation Authority) transit services. It offers an intuitive interface to explore regional rail lines, trolley routes, station amenities, and visual street view imagery for better navigation and planning.

<img width="1845" height="3011" alt="dark mode" src="https://github.com/user-attachments/assets/08671598-9bf1-4f53-a675-e3a29ed4663a" />

<img width="1845" height="3035" alt="light mode" src="https://github.com/user-attachments/assets/8b017b54-d9ee-40a5-b0cc-37bb096b2fb3" />

## Features

### 🚂 Regional Rail Information
- Complete list of all SEPTA regional rail lines
- Detailed station information for each line
- Station amenities including parking, accessibility, bike racks, and sales offices
- Operating hours and contact information

### 🚊 Trolley System Overview
- All trolley routes with color-coded identification
- Station locations and accessibility information
- Lazy-loaded data for optimal performance

### 🖼️ Street View Integration
- Google Street View images for station locations
- Multi-directional views (North, East, South, West)
- Visual context for station entrances and surroundings

### 🎨 Modern UI/UX
- Responsive design with dark/light mode support
- Clean, accessible interface using Tailwind CSS
- Loading states and error handling

### 📊 System Statistics
- Counts of rail lines, stations, routes, and stops
- Overview dashboard with key metrics

## Project Structure

```
SAD/
├── src/
│   ├── lib/
│   │   ├── components/          # Reusable UI components
│   │   │   ├── ui/             # Base UI components (cards, tabs, etc.)
│   │   │   ├── SystemOverview.svelte
│   │   │   ├── TransitTabs.svelte
│   │   │   ├── RegionalRailSection.svelte
│   │   │   └── TrolleySection.svelte
│   │   ├── server/             # Server-side services
│   │   │   ├── septa/          # SEPTA API integrations
│   │   │   │   ├── api.ts      # General SEPTA API service
│   │   │   │   ├── regional-rail.ts
│   │   │   │   ├── trolley.ts
│   │   │   │   ├── geolocation.ts
│   │   │   │   └── streetview.ts
│   │   │   ├── types.ts        # TypeScript type definitions
│   │   │   └── utils/          # Utility functions
│   │   ├── assets/             # Static assets
│   │   ├── hooks/              # Custom Svelte hooks
│   │   └── index.ts            # Library exports
│   ├── routes/
│   │   ├── api/                # API endpoints
│   │   │   ├── regional-rail/  # Regional rail data API
│   │   │   ├── trolley/        # Trolley data API
│   │   │   ├── system-status/  # System status API
│   │   │   ├── transit-amenities/ # Station amenities API
│   │   │   ├── transit-images/ # Street view images API
│   │   │   └── location-services/ # Geolocation services API
│   │   ├── +layout.svelte      # Root layout
│   │   ├── +layout.ts          # Layout configuration
│   │   ├── +page.svelte        # Main page component
│   │   └── +page.ts            # Page configuration
│   ├── app.css                # Global styles
│   ├── app.d.ts               # TypeScript declarations
│   └── app.html               # HTML template
├── static/                     # Static files
│   ├── fonts/                  # Custom fonts
│   ├── Trolley_Stations.csv    # Trolley station data
│   ├── bus_routes.json         # Bus route information
│   ├── regional_rail_info.json # Regional rail station data
│   ├── trolley_routes.json     # Trolley route data
│   └── robots.txt              # SEO robots file
├── .env                        # Environment variables (private)
```

## Tech Stack

- **Framework**: SvelteKit 2.x
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4.x with custom components
- **UI Components**: bits-ui, Lucide icons
- **Build Tool**: Vite
- **Deployment**: Adapter-static (default) or adapter-node
- **Data Processing**: csv-parse for CSV handling
- **External APIs**: SEPTA APIs, Google Street View API

## Prerequisites

- Node.js 18.x or higher
- npm or pnpm package manager

## Setup Instructions

1. **Clone the repository** (if applicable) or navigate to the project directory:
   ```bash
   cd sad
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Configuration**:

   Create a `.env` file based on `.env.example` with the required environment variables:

   ```bash
   # Required for Street View functionality
   GOOGLE_STREETVIEW_API_KEY=your_google_api_key_here

   # Optional: Deployment adapter (defaults to 'static')
   # ADAPTER=node  # Use 'node' for server-side rendering, leave unset for static
   ```

   Alternatively, copy `.env.example` to `.env` and fill in the actual values.

   **Obtaining API Keys:**
   - **Google Street View API Key**:
     1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
     2. Create a new project or select an existing one
     3. Enable the "Street View Static API"
     4. Create credentials (API Key)
     5. Restrict the API key to your domain for security

## Development

### Running the Development Server

Start the development server with hot reload:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

Build the application for production:
```bash
npm run build
```

### Preview Production Build

Preview the production build locally:
```bash
npm run preview
```

### Code Quality

- **Linting**: Check code quality with ESLint
  ```bash
  npm run lint
  ```

- **Type Checking**: Verify TypeScript types
  ```bash
  npm run check
  ```

- **Formatting**: Format code with Prettier
  ```bash
  npm run format
  ```

## API Endpoints

The application provides several API endpoints for data access:

- `GET /api/regional-rail?type=routes` - Get all regional rail routes
- `GET /api/regional-rail?type=stations` - Get all regional rail stations
- `GET /api/regional-rail?type=stations&line={line_name}` - Get stations for specific line
- `GET /api/trolley?type=routes` - Get all trolley routes
- `GET /api/trolley?type=stations` - Get all trolley stations
- `GET /api/system-status` - Get system status information
- `GET /api/transit-amenities` - Get station amenities data
- `GET /api/transit-images?lat={lat}&lon={lon}` - Get street view images
- `GET /api/location-services?lat={lat}&lon={lon}` - Find nearest stations

## Data Sources

- **SEPTA APIs**: Real-time transit data and station information
- **Static Files**: Pre-processed transit route and station data stored in JSON/CSV format
- **Google Street View**: Visual imagery for station locations

## Deployment

### Static Site (Default)

The application is configured to deploy as a static site by default:

1. Build the application: `npm run build`
2. Deploy the `build/` directory to any static hosting service (Netlify, Vercel, GitHub Pages, etc.)

### Node.js Server

To deploy with server-side rendering:

1. Set environment variable: `ADAPTER=node`
2. Build the application: `npm run build`
3. Deploy the `build/` directory to a Node.js hosting service

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- SEPTA for providing public transit APIs
- Google for Street View imagery
