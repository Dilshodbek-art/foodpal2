"""
FoodPal Bot - Professional Telegram Food Order Bot
A Telegram bot with web interface for food ordering

How to run on Replit (Reserved VM):
1. Set environment variables in Secrets:
   - BOT_TOKEN: Your Telegram bot token from @BotFather
   - ADMIN_ID: Your Telegram user ID (admin who receives orders)
   - REPLIT_URL: Your Replit app URL (e.g., https://yourapp.replit.app)

2. Click "Run" button - the bot will start automatically
3. Open your bot in Telegram and click "Open Menu 🍔"
4. Orders will be sent to the admin Telegram ID

Requirements:
- Flask for web server
- python-telegram-bot for Telegram API
- python-dotenv for environment variables
"""

import os
import json
import logging
from datetime import datetime
from threading import Thread
from flask import Flask, render_template, request, jsonify
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup, WebAppInfo
from telegram.ext import Application, CommandHandler, MessageHandler, filters, ContextTypes
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configuration
BOT_TOKEN = os.getenv('BOT_TOKEN', '')
ADMIN_ID = os.getenv('ADMIN_ID', '')
REPLIT_URL = os.getenv('REPLIT_URL', 'http://0.0.0.0:5000')

# Ensure REPLIT_URL has https:// prefix for Telegram WebApp
if REPLIT_URL and not REPLIT_URL.startswith(('http://', 'https://')):
    REPLIT_URL = f'https://{REPLIT_URL}'

# Setup logging
logging.basicConfig(
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    level=logging.INFO
)
logger = logging.getLogger(__name__)

# Flask app
app = Flask(__name__, 
            template_folder='templates',
            static_folder='static')

# Data paths
MENU_FILE = 'menu.json'
ORDERS_DIR = 'data'
ORDERS_FILE = os.path.join(ORDERS_DIR, 'orders.json')

# Create data directory if it doesn't exist
os.makedirs(ORDERS_DIR, exist_ok=True)

# Initialize orders file if it doesn't exist
if not os.path.exists(ORDERS_FILE):
    with open(ORDERS_FILE, 'w') as f:
        json.dump([], f)

# Load menu
def load_menu():
    """Load menu from JSON file"""
    try:
        with open(MENU_FILE, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        logger.error("menu.json not found")
        return []

# Save order
def save_order(order_data):
    """Save order to orders.json"""
    try:
        # Load existing orders
        with open(ORDERS_FILE, 'r') as f:
            orders = json.load(f)
        
        # Add new order
        order_data['order_id'] = len(orders) + 1
        order_data['timestamp'] = datetime.now().isoformat()
        orders.append(order_data)
        
        # Save back to file
        with open(ORDERS_FILE, 'w') as f:
            json.dump(orders, f, indent=2)
        
        return order_data['order_id']
    except Exception as e:
        logger.error(f"Error saving order: {e}")
        return None

# Disable caching to ensure users see latest changes
@app.after_request
def add_header(response):
    """Add headers to prevent caching"""
    response.headers['Cache-Control'] = 'no-store, no-cache, must-revalidate, post-check=0, pre-check=0, max-age=0'
    response.headers['Pragma'] = 'no-cache'
    response.headers['Expires'] = '-1'
    return response

# Flask routes
@app.route('/')
def index():
    """Serve the main web app"""
    return render_template('index.html')

@app.route('/api/menu')
def get_menu():
    """API endpoint to get menu items"""
    menu = load_menu()
    return jsonify(menu)

@app.route('/api/order', methods=['POST'])
def create_order():
    """API endpoint to submit an order"""
    try:
        # Validate request has JSON data
        if not request.json:
            return jsonify({
                'success': False,
                'message': 'Invalid request: JSON data required'
            }), 400
        
        order_data = request.json
        
        # Validate required fields
        required_fields = ['name', 'phone', 'address', 'items']
        missing_fields = [field for field in required_fields if not order_data.get(field)]
        
        if missing_fields:
            return jsonify({
                'success': False,
                'message': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400
        
        # Validate cart is not empty
        if not order_data.get('items') or len(order_data['items']) == 0:
            return jsonify({
                'success': False,
                'message': 'Cart is empty'
            }), 400
        
        # Validate items have required fields
        for item in order_data['items']:
            if not all(key in item for key in ['name', 'price', 'quantity']):
                return jsonify({
                    'success': False,
                    'message': 'Invalid item data in cart'
                }), 400
        
        # Save order
        order_id = save_order(order_data)
        
        # Check if order was saved successfully
        if not order_id:
            return jsonify({
                'success': False,
                'message': 'Failed to save order. Please try again.'
            }), 500
        
        # Try to send order to admin (errors shouldn't fail the order)
        if ADMIN_ID and BOT_TOKEN:
            try:
                send_order_to_admin(order_data)
            except Exception as notify_error:
                logger.error(f"Failed to notify admin: {notify_error}")
                # Order is still saved, so we continue
        
        return jsonify({
            'success': True,
            'order_id': order_id,
            'message': 'Order placed successfully!'
        })
    except Exception as e:
        logger.error(f"Error creating order: {e}")
        return jsonify({
            'success': False,
            'message': 'An error occurred while processing your order'
        }), 500

def send_order_to_admin(order_data):
    """Send order notification to admin via Telegram"""
    try:
        from telegram import Bot
        import asyncio
        
        async def send_message():
            bot = Bot(token=BOT_TOKEN)
            
            # Format order message
            message = "🔔 *New Order Received!*\n\n"
            message += f"*Order ID:* #{order_data.get('order_id', 'N/A')}\n"
            message += f"*Customer:* {order_data.get('name', 'N/A')}\n"
            message += f"*Phone:* {order_data.get('phone', 'N/A')}\n"
            message += f"*Address:* {order_data.get('address', 'N/A')}\n\n"
            message += "*Items:*\n"
            
            total = 0
            for item in order_data.get('items', []):
                price = item['price'] * item['quantity']
                total += price
                message += f"• {item['name']} x{item['quantity']} - ${price:.2f}\n"
            
            message += f"\n*Total:* ${total:.2f}"
            
            await bot.send_message(
                chat_id=ADMIN_ID,
                text=message,
                parse_mode='Markdown'
            )
        
        # Run async function
        asyncio.run(send_message())
        logger.info(f"Order sent to admin {ADMIN_ID}")
    except Exception as e:
        logger.error(f"Error sending order to admin: {e}")

# Telegram Bot Handlers
async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handler for /start command"""
    if not update.message:
        return
    
    keyboard = [
        [InlineKeyboardButton(
            "🍔 Open Menu",
            web_app=WebAppInfo(url=REPLIT_URL)
        )]
    ]
    reply_markup = InlineKeyboardMarkup(keyboard)
    
    welcome_message = (
        "🍕 *Welcome to FoodPal Bot!*\n\n"
        "Your favorite food delivery service 🚀\n\n"
        "Click the button below to browse our menu and place your order!"
    )
    
    await update.message.reply_text(
        welcome_message,
        reply_markup=reply_markup,
        parse_mode='Markdown'
    )

async def help_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handler for /help command"""
    if not update.message:
        return
    
    help_text = (
        "🤖 *FoodPal Bot Help*\n\n"
        "Commands:\n"
        "/start - Open the food menu\n"
        "/help - Show this help message\n\n"
        "How to order:\n"
        "1. Click 'Open Menu 🍔' button\n"
        "2. Browse and add items to cart\n"
        "3. Fill in delivery details\n"
        "4. Confirm your order\n\n"
        "Need assistance? Contact our support!"
    )
    
    await update.message.reply_text(help_text, parse_mode='Markdown')

async def echo(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Handler for regular messages"""
    if not update.message:
        return
    
    keyboard = [
        [InlineKeyboardButton(
            "🍔 Open Menu",
            web_app=WebAppInfo(url=REPLIT_URL)
        )]
    ]
    reply_markup = InlineKeyboardMarkup(keyboard)
    
    await update.message.reply_text(
        "Click the button below to view our menu! 👇",
        reply_markup=reply_markup
    )

def run_bot():
    """Run the Telegram bot"""
    try:
        if not BOT_TOKEN:
            logger.error("BOT_TOKEN not set! Please add it to your environment variables.")
            return
        
        # Create the Application
        application = Application.builder().token(BOT_TOKEN).build()
        
        # Add handlers
        application.add_handler(CommandHandler("start", start))
        application.add_handler(CommandHandler("help", help_command))
        application.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, echo))
        
        logger.info("Bot started successfully! Use /start in Telegram to begin.")
        
        # Run the bot
        application.run_polling(allowed_updates=Update.ALL_TYPES)
    except Exception as e:
        logger.error(f"Error running bot: {e}")

def run_flask():
    """Run the Flask web server"""
    logger.info(f"Flask server starting on 0.0.0.0:5000")
    app.run(host='0.0.0.0', port=5000, debug=False)

if __name__ == '__main__':
    if not BOT_TOKEN:
        print("=" * 60)
        print("⚠️  WARNING: BOT_TOKEN not found!")
        print("=" * 60)
        print("Please set the following environment variables in Replit Secrets:")
        print("1. BOT_TOKEN - Get it from @BotFather on Telegram")
        print("2. ADMIN_ID - Your Telegram user ID")
        print("3. REPLIT_URL - Your Replit app URL")
        print("=" * 60)
        print("\nFlask server will start, but Telegram bot won't work without BOT_TOKEN")
        print("=" * 60)
    
    # Run Flask and Bot in separate threads
    flask_thread = Thread(target=run_flask)
    flask_thread.daemon = True
    flask_thread.start()
    
    # Run bot in main thread
    if BOT_TOKEN:
        run_bot()
    else:
        # Keep Flask running
        flask_thread.join()
