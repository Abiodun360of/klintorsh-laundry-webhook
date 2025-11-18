// index.js (Dialogflow ES Webhook for Klintorsh Laundry Services)

const express = require("express");
const bodyParser = require("body-parser");
const { WebhookClient } = require("dialogflow-fulfillment");

const app = express();
app.use(bodyParser.json());

// Helper function to format ISO time to readable format
function formatTime(isoTime) {
  if (!isoTime) return "a convenient time";
  
  try {
    const date = new Date(isoTime);
    const hours = date.getHours();
    const minutes = date.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    
    return `${displayHours}:${minutes} ${ampm}`;
  } catch (error) {
    console.error("Error formatting time:", error);
    return isoTime; // Return original if formatting fails
  }
}

// Helper function to format items array
function formatItems(items) {
  if (!items) return "your items";
  
  if (Array.isArray(items)) {
    return items.join(', ');
  }
  
  return items;
}

app.post("/webhook", (req, res) => {
  const agent = new WebhookClient({ request: req, response: res });
  console.log("Dialogflow Request body:", JSON.stringify(req.body));

  // Welcome Intent
  function welcome(agent) {
    agent.add("Welcome to Klintorsh Laundry Services! 👋\n\nHow can I help you today?");
  }

  // Fallback Intent
  function fallback(agent) {
    agent.add("I didn't understand. I'm sorry, can you try again?");
  }

  // Pricing Intent
  function pricing(agent) {
    agent.add(
      "Here is our price list:\n\n" +
      "👕 Shirt: ₦500\n" +
      "👖 Trousers: ₦700\n" +
      "👗 Gown: ₦1,000\n" +
      "🧥 Suit: ₦1,500\n\n" +
      "Would you like to place an order?"
    );
  }

  // Pickup Intent
  function pickup(agent) {
    const name = agent.parameters.name || agent.parameters.person || "Customer";
    const address = agent.parameters.address || "your address";
    const pickupTime = agent.parameters.pickup_time;
    const formattedTime = formatTime(pickupTime);

    agent.add(
      `Great! Your pickup has been scheduled. ✅\n\n` +
      `📌 Name: ${name}\n` +
      `🏠 Address: ${address}\n` +
      `🕒 Pickup Time: ${formattedTime}\n\n` +
      `A Klintorsh rider will arrive at your location. Thank you!`
    );
  }

  // Delivery Intent
  function delivery(agent) {
    agent.add(
      "Delivery is available! 🚚\n\n" +
      "₦500 delivery fee within Lagos.\n\n" +
      "Do you want delivery for your laundry?"
    );
  }

  // Order Details Intent
  function orderDetails(agent) {
    const name = agent.parameters.customer_name || agent.parameters.name || agent.parameters.person || "Customer";
    const address = agent.parameters.address || "your address";
    const items = agent.parameters.items;
    const pickupTime = agent.parameters.pickup_time;
    
    // Format items and time nicely
    const formattedItems = formatItems(items);
    const formattedTime = formatTime(pickupTime);

    // Log for debugging
    console.log("Order Details Parameters:", {
      name,
      address,
      items,
      pickupTime,
      formattedItems,
      formattedTime
    });

    agent.add(
      `Thank you ${name}! 🙌\n\n` +
      `Your order details:\n` +
      `📍 Pickup Address: ${address}\n` +
      `🧺 Items: ${formattedItems}\n` +
      `⏰ Pickup Time: ${formattedTime}\n\n` +
      `Should I confirm and book your order?`
    );
  }

  // Order Confirmation Intent
  function orderConfirm(agent) {
    // Get parameters from context
    const context = agent.context.get('order-details');
    
    if (context) {
      const name = context.parameters.customer_name || context.parameters.name || "Customer";
      const address = context.parameters.address;
      const items = context.parameters.items;
      const pickupTime = context.parameters.pickup_time;
      
      const formattedItems = formatItems(items);
      const formattedTime = formatTime(pickupTime);
      
      agent.add(
        `Perfect! Your order has been confirmed! ✅\n\n` +
        `📌 Order Summary:\n` +
        `Name: ${name}\n` +
        `Address: ${address}\n` +
        `Items: ${formattedItems}\n` +
        `Pickup: ${formattedTime}\n\n` +
        `We'll send a rider to pick up your laundry. You'll receive a confirmation SMS shortly. Thank you for choosing Klintorsh! 🧺✨`
      );
    } else {
      agent.add("I'm sorry, I couldn't find your order details. Please start over.");
    }
  }

  // Tracking Intent
  function trackOrder(agent) {
    agent.add(
      "To track your order, please provide your order number.\n\n" +
      "Example: KL-12345"
    );
  }

  // Hours Intent
  function businessHours(agent) {
    agent.add(
      "📅 Our Business Hours:\n\n" +
      "Monday - Friday: 7:00 AM - 8:00 PM\n" +
      "Saturday: 8:00 AM - 6:00 PM\n" +
      "Sunday: 9:00 AM - 5:00 PM\n\n" +
      "We're here to serve you! 😊"
    );
  }

  // Map intents to handlers
  let intentMap = new Map();
  intentMap.set("Default Welcome Intent", welcome);
  intentMap.set("Default Fallback Intent", fallback);
  intentMap.set("Price List", pricing);
  intentMap.set("Pickup Request", pickup);
  intentMap.set("Delivery Info", delivery);
  intentMap.set("laundry.order.details", orderDetails);
  intentMap.set("laundry.order.confirm", orderConfirm);
  intentMap.set("laundry.tracking", trackOrder);
  intentMap.set("laundry.hours", businessHours);

  agent.handleRequest(intentMap);
});

// Health check endpoint
app.get("/", (req, res) => {
  res.send("Klintorsh Laundry Webhook is running! 🧺");
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Klintorsh Laundry webhook running on port ${PORT}`);
});