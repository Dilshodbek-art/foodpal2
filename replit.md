# FoodPal Bot - Telegram Food Ordering System

## Overview

FoodPal Bot is a Telegram-based food ordering system that combines a Telegram bot interface with a web-based menu application. Users interact with the bot in Telegram, which provides access to a web interface for browsing menu items and placing orders. The system handles order collection, stores order data, and notifies administrators through Telegram when new orders are placed.

The application is designed to run on Replit's Reserved VM infrastructure, providing a simple deployment model for small to medium-scale food ordering operations.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

**October 2025 - Premium UI/UX Enhancement:**
- Upgraded to modern, professional food delivery app design
- Added Poppins font family for typography
- Implemented gradient backgrounds (orange to gold tones)
- Added glassmorphism cards with backdrop blur effects
- Created floating bottom navigation bar (Home, Cart, Checkout, Profile)
- Implemented light/dark mode toggle with localStorage persistence
- Added animated loading screen with spinning food icon
- Enhanced buttons with 3D effects and micro-animations
- Improved form designs with icon labels
- Added smooth section transitions and page animations
- Optimized for Telegram WebApp with haptic feedback support
- Mobile-responsive design for perfect display on phones

## System Architecture

### Application Structure

**Hybrid Bot + Web Application Pattern**: The system uses a dual-interface approach where Telegram serves as the customer entry point, while the actual ordering experience happens through an embedded web application (Telegram WebApp). This architecture separates concerns between user communication (Telegram) and transaction processing (web interface).

**Rationale**: Telegram's WebApp feature allows for richer UI/UX than inline keyboards while maintaining the convenience of in-app ordering. Users don't need to leave Telegram, but get the benefits of a full web interface.

### Frontend Architecture

**Technology Stack**: Vanilla JavaScript with HTML/CSS, served through Flask's template system. No frontend framework is used.

**Design System**: Premium food delivery app aesthetic with modern UI/UX patterns:
- **Typography**: Poppins font family for professional, clean appearance
- **Color Scheme**: Gradient-based (orange to gold) with glassmorphism effects
- **Visual Style**: Rounded corners (20px), soft shadows, smooth animations
- **Theming**: Light/dark mode support with automatic Telegram theme detection
- **Navigation**: Mobile-first design with floating bottom navigation bar
- **Loading Experience**: Animated loading screen with spinning food icon

**Rationale**: Keeps the application lightweight while delivering a premium user experience comparable to high-end food delivery apps (Bolt Food, Wolt). The glassmorphism and gradient design creates depth and modern appeal without requiring complex frameworks.

**Client-Side State Management**: Cart state is maintained in browser memory (JavaScript arrays/objects) and synchronized with the backend only during checkout. Theme preference persists via localStorage.

**Pros**: 
- Simple to maintain, no build process required
- Premium appearance rivaling native apps
- Fast load times with smooth 60fps animations
- Responsive design optimized for Telegram WebApp
- Light/dark mode for user preference

**Cons**: 
- Limited scalability for complex UI interactions
- No state persistence across sessions (except theme)

### Backend Architecture

**Web Framework**: Flask (Python) provides the HTTP server for both serving the web interface and exposing API endpoints.

**Bot Framework**: python-telegram-bot library handles all Telegram Bot API interactions, including command handlers and message processing.

**Threading Model**: Flask web server and Telegram bot polling run in separate threads to allow concurrent operation. The bot's webhook mode is not used; instead, polling is employed for simplicity in the Replit environment.

**Rationale**: Flask is lightweight and perfect for small-scale applications. Running both the web server and bot in the same process simplifies deployment and resource management on Replit's platform.

**Alternatives Considered**: 
- Using webhook mode for the bot would be more efficient but requires HTTPS and proper URL routing
- Separate services for web and bot would provide better separation but increase complexity

### Data Storage

**Order Persistence**: JSON file-based storage (`data/orders.json`) for order history. Each order is appended to a JSON array.

**Menu Data**: Static JSON file (`menu.json`) contains the menu items with pricing and descriptions.

**Rationale**: File-based storage is sufficient for a small-scale operation and requires no additional infrastructure. JSON format is human-readable and easily editable.

**Pros**: Zero configuration, no database setup, easy to backup and inspect
**Cons**: Not suitable for high concurrency, no ACID guarantees, no querying capabilities

**Future Consideration**: The architecture can be upgraded to use a proper database (PostgreSQL with Drizzle ORM or similar) if order volume increases or concurrent access becomes a requirement.

### Configuration Management

**Environment Variables**: Uses python-dotenv to load configuration from environment variables (BOT_TOKEN, ADMIN_ID, REPLIT_URL) stored in Replit Secrets.

**Rationale**: Separates sensitive credentials from code, follows twelve-factor app principles, and works seamlessly with Replit's Secrets management.

### API Design

**RESTful Endpoints**: 
- `GET /api/menu` - Retrieves menu items
- `POST /api/order` - Submits new orders

**Rationale**: Simple REST API is sufficient for the limited set of operations. No authentication is required as the web app is accessed through Telegram's trusted WebApp context.

### Notification System

**Admin Notifications**: When orders are placed, the Telegram bot sends a formatted message to the admin's Telegram account (specified by ADMIN_ID).

**Rationale**: Leverages Telegram's existing infrastructure for real-time notifications without requiring email setup or push notification services.

## External Dependencies

### Third-Party Services

**Telegram Bot API**: Core messaging platform that provides both the customer interface and admin notification channel. Requires a bot token obtained from @BotFather.

**Replit Hosting**: The application is designed specifically for Replit's Reserved VM environment, which provides:
- Always-on hosting
- HTTPS endpoints
- Environment variable management (Secrets)
- Automatic domain assignment

### Python Libraries

**Flask**: Web framework for serving HTML templates and API endpoints
**python-telegram-bot**: Official Python wrapper for Telegram Bot API, handles all bot interactions
**python-dotenv**: Environment variable management for configuration

### Data Dependencies

**Menu Configuration**: `menu.json` serves as the product catalog. This file must be manually updated to modify menu items, pricing, or descriptions.

**Order Storage**: `data/orders.json` accumulates all order records. This file grows indefinitely and may require periodic archival.

### Integration Points

**Telegram WebApp**: The web interface is launched through Telegram's WebApp feature using an InlineKeyboardButton with WebAppInfo. This creates a trusted context where the web app knows it was launched from Telegram.

**File System**: The application assumes write access to the `data/` directory for order persistence.