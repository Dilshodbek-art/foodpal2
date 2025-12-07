# 🍔 FoodPal Bot - Professional Telegram Food Order Bot

A modern, professional Telegram food ordering bot with a beautiful web interface built using Python, Flask, and the Telegram Bot API.

## ✨ Features

- **Interactive Web Menu** - Beautiful responsive web interface with modern fast-food styling
- **Easy Ordering** - Browse menu, add items to cart, and place orders directly from Telegram
- **Order Management** - Automatically saves all orders to JSON file
- **Admin Notifications** - Sends order details to admin via Telegram
- **Customer Details** - Collects delivery address and contact information
- **Mobile Responsive** - Works perfectly on all devices
- **Fast Food Design** - Modern red/yellow color scheme with smooth animations

## 🚀 Setup Instructions (Replit Reserved VM)

### Step 1: Get Your Telegram Bot Token

1. Open Telegram and search for `@BotFather`
2. Send `/newbot` command
3. Follow the instructions to create your bot
4. Give it a name (e.g., "FoodPal Bot")
5. Give it a username (e.g., "YourFoodPalBot")
6. Copy the **bot token** you receive

### Step 2: Get Your Telegram User ID

1. Open Telegram and search for `@userinfobot`
2. Start the bot
3. Copy your **user ID** (this is where you'll receive orders)

### Step 3: Set Up Environment Variables in Replit

1. Click on "Tools" in the left sidebar
2. Select "Secrets"
3. Add the following secrets:

```
BOT_TOKEN = your_bot_token_from_botfather
ADMIN_ID = your_telegram_user_id
REPLIT_URL = https://your-repl-name.your-username.repl.co
```

**Important:** Replace the values with your actual credentials!

### Step 4: Run the Bot

1. Click the **"Run"** button at the top
2. Wait for the server to start (you'll see "Flask server starting...")
3. The web interface will open automatically

### Step 5: Test Your Bot

1. Open Telegram and find your bot
2. Send `/start` command
3. Click the **"🍔 Open Menu"** button
4. Browse the menu and place a test order!

## 📁 Project Structure

```
.
├── main.py                 # Flask server + Telegram bot
├── templates/
│   └── index.html         # Web interface HTML
├── static/
│   ├── style.css          # Styling (red/yellow fast food theme)
│   └── script.js          # Frontend JavaScript
├── menu.json              # Food menu items
├── data/
│   └── orders.json        # Order history
├── .env.example           # Environment variables template
└── README.md              # This file
```

## 🍕 Customizing the Menu

Edit `menu.json` to add, remove, or modify menu items:

```json
{
  "id": 1,
  "name": "Classic Burger",
  "description": "Juicy beef patty with lettuce, tomato, cheese",
  "price": 8.99,
  "emoji": "🍔",
  "image": ""
}
```

- **id**: Unique identifier (increment for each item)
- **name**: Item name
- **description**: Short description
- **price**: Price in dollars
- **emoji**: Emoji to display (use when image is empty)
- **image**: URL to image (optional, leave empty to use emoji)

## 🎨 Customizing the Design

### Colors

Edit `static/style.css` to change the color scheme:

```css
:root {
    --primary-red: #E63946;      /* Main accent color */
    --primary-yellow: #FFD700;   /* Secondary accent */
    --dark-gray: #2B2D42;        /* Text color */
}
```

### Layout

Modify `templates/index.html` to change the layout structure.

## 📦 How Orders Work

1. Customer places order through web interface
2. Order is saved to `data/orders.json`
3. Admin receives notification via Telegram with:
   - Customer name
   - Phone number
   - Delivery address
   - Order items and quantities
   - Total price

## 🛠️ Tech Stack

- **Python 3.11** - Backend programming language
- **Flask** - Web framework
- **python-telegram-bot** - Telegram Bot API wrapper
- **HTML/CSS/JS** - Frontend interface
- **JSON** - Data storage

## 📝 API Endpoints

- `GET /` - Main web interface
- `GET /api/menu` - Get menu items (JSON)
- `POST /api/order` - Submit new order (JSON)

## 🔧 Troubleshooting

### Bot doesn't respond in Telegram

- Check that `BOT_TOKEN` is set correctly in Secrets
- Make sure the workflow is running (green indicator)
- Check logs for error messages

### Web interface doesn't load

- Verify Flask server is running on port 5000
- Check that `REPLIT_URL` is set correctly
- Clear browser cache and refresh

### Orders not received by admin

- Verify `ADMIN_ID` is your correct Telegram user ID
- Check that `BOT_TOKEN` is valid
- Make sure bot is not blocked by admin

## 📱 Testing Locally

The web interface can be tested directly in the browser without Telegram. Just visit your Replit URL to browse the menu and test the ordering flow.

## 🔐 Security Notes

- Never commit `.env` file to version control
- Keep your `BOT_TOKEN` secret
- Only share the bot link with trusted users
- Order data is stored locally in JSON (not encrypted)

## 📄 License

This project is open source and available for personal and commercial use.

## 🎉 Enjoy!

Your FoodPal Bot is now ready to take orders! Customize the menu, adjust the styling, and start delivering delicious food! 🚀
