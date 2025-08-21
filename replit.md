# Overview

"Hermes Planilha" is a modern betting management web application built with Next.js + React and Material-UI that provides an interactive interface for tracking betting activities. The app is designed for web deployment so multiple users can access it without installing anything - just share the link. It features a dark OLED theme specifically requested by the user and allows users to record bets, calculate ROI automatically, and manage links to various Brazilian betting houses. It features a responsive design with automatic calculations, color-coded ROI indicators, and clickable links to betting platforms.

## Recent Changes (August 2025)
- **All Material-UI Grid v2 bugs fixed**: Updated from deprecated Grid to Grid2 with proper imports
- **SSR Hydration issues resolved**: Added proper browser checks for window object access
- **Missing dependencies installed**: @hookform/resolvers package added for form validation
- **Vercel deployment optimized**: Corrected vercel.json configuration removing functions property
- **Production ready**: All compilation errors resolved, application fully functional
- **Project size optimized**: Final ZIP package is 224 KB with all unnecessary files removed

# User Preferences

Preferred communication style: Simple, everyday language.

## Interface Preferences
- **Web Application**: Designed for web deployment, no installation needed for users
- **Dark OLED Theme**: Pure black (#000000) background with minimal gray accents
- New bet form should be in the main panel (not sidebar)
- Sidebar should contain month filters and "Geral" option for all-time view
- Profit colors: Green (#00e676) for gains, Red (#ff5252) for losses
- Monthly filtering with automatic month detection from data
- Modern Material-UI components with clean design
- Responsive layout that works on all devices
- Shareable link for friends to access without downloads

# System Architecture

## Frontend Architecture
- **Framework**: Next.js 15.5.0 with React 19.1.1 for modern web application
- **UI Library**: Material-UI (MUI) 7.3.1 with custom dark OLED theme
- **Styling**: Emotion for CSS-in-JS styling with global CSS for custom components
- **User Interface**: Responsive single-page application with grid-based layout
- **Interactive Elements**: Form controls, data tables, filtering, and real-time calculations
- **Authentication**: Replit Auth integration with custom login/logout flow

## Authentication System
- **Replit Auth Integration**: Custom implementation using Replit's authentication headers
- **Session Management**: HTTP-only cookies for secure session storage
- **Development Mode**: Demo user fallback for local development without Replit headers
- **Login Flow**: Automatic redirect to login page for unauthenticated users
- **User Interface**: Auth header with user avatar, name, and logout functionality
- **Middleware Protection**: Route protection for authenticated-only access

## Data Management  
- **Data Structure**: Replit Database for cloud-based multi-device synchronization
- **Persistence**: Replit DB with user-specific data keys for cross-device access
- **Session State**: React useState and useEffect hooks for state management
- **Data Processing**: Automatic calculation of profits/losses based on bet amounts and returns
- **Date Handling**: Smart date parsing that auto-completes with current month when only day is provided
- **Multi-Device Sync**: Data automatically synchronizes across PC, mobile, and tablet devices

## Business Logic
- **Profit Calculation**: Automatic computation of profit/loss when bet amount and return values are entered
- **Percentage Sharing**: Special 40% profit calculation when return cells are marked with specific color (#fff2cc)
- **Color Coding**: Visual indicators for profit (black) and loss (red) amounts
- **Link Management**: Predefined mapping of betting house names to their respective URLs

## Key Features
- **Automatic Calculations**: Real-time profit/loss computation based on user input
- **Smart Date Entry**: Auto-completion of dates with current month/year
- **Visual Feedback**: Color-coded profit indicators and special markup for shared profits
- **External Navigation**: Direct links to 28+ Brazilian betting platforms
- **Data Persistence**: Session-based data storage during user interaction

# External Dependencies

## Core Libraries
- **Next.js**: React framework with server-side rendering and routing
- **React**: Component-based UI library for building interactive interfaces
- **Material-UI (MUI)**: Component library with theming and responsive design
- **Recharts**: Composable charting library built on React components
- **Emotion**: CSS-in-JS library for styling components

## Betting House Integrations
- **28 Brazilian Betting Platforms**: Predefined links to major betting houses including BRX Bet, 7Games, Betão, BullsBet, R7 Bet, SuperBet, Papi Games, B1Bet, OnaBet, MMABet, 7K Bet, Esportes da Sorte, DonaldBet, HiperBet, PixBet, ApostaTudo, Bet da Sorte, MultiBet, ObaBet, Vai de Bet, Jogão Bet, Jogo de Ouro, Rei do Pitaco, Esportiva Bet, BetPix365, Up Bet, BetFácil, and Betano
- **Direct Navigation**: Clickable links that open betting platforms in new tabs/windows

## Data Processing
- **Regular Expressions**: Pattern matching for data validation and formatting
- **DateTime**: Date and time manipulation for smart date entry features
- **Color Processing**: Hex color code handling for visual indicators and profit sharing calculations