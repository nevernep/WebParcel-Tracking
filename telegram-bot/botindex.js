const TelegramBot = require('node-telegram-bot-api'); //โมดูล Telegram Bot API
const mysql = require('mysql');
const express = require('express');
const bodyParser = require('body-parser');

const app = express();
const PORT = 4000;

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (!TELEGRAM_BOT_TOKEN) {
  throw new Error("Missing required environment variable: TELEGRAM_BOT_TOKEN");
}

// สร้างบอท Telegram โดยใช้โหมด polling (ดึงข้อมูลแบบต่อเนื่อง)
const bot = new TelegramBot(TELEGRAM_BOT_TOKEN, { polling: true });// long polling 

app.use(bodyParser.json());
app.get("/", (req, res) => {
  res.send("Telegram bot (polling) is running!");
});
app.listen(PORT, () => {
  console.log(`Express server is running on http://localhost:${PORT}`);
});

const db = mysql.createPool({
  connectionLimit: 10,
  host: "localhost",
  port: 8840,
  user: "root",
  password: "root",
  database: "webdb"
});

// ตัวแปรเก็บผู้ใช้ที่สมัครรับการแจ้งเตือน
let subscriptions = {};

// ฟังก์ชันส่งข้อความผ่าน Telegram
async function sendTelegramMessage(chatId, message, extraOpts = {}) {
  try {
    await bot.sendMessage(chatId, message, extraOpts);
  } catch (error) {
    console.error("Error sending message via Telegram:", error);
  }
}

// ตรวจสอบข้อความที่ได้รับจากผู้ใช้
bot.on('message', (msg) => {
  const chatId = msg.chat.id;
  const text = msg.text.trim();

  if (text === "/start") {
    sendTelegramMessage(chatId, "ยินดีต้อนรับ! กรุณาส่งหมายเลขพัสดุของคุณเพื่อดูสถานะพัสดุกับ Kiki");
  } else { // ค้นหาสถานะพัสดุจากฐานข้อมูล
    db.query("SELECT status FROM parcels WHERE tracking_number = ?", [text], (err, results) => {
      if (err) {
        console.error("Database query error:", err);
        sendTelegramMessage(chatId, "เกิดข้อผิดพลาดในการดึงข้อมูลพัสดุ :(");
      } else if (results.length === 0) {
        sendTelegramMessage(chatId, "ไม่พบพัสดุที่มีหมายเลขดังกล่าว :(");
      } else {
        const currentStatus = results[0].status;
        // ส่งสถานะปัจจุบันให้ผู้ใช้
        sendTelegramMessage(chatId, `Status : ${currentStatus}`);

        if (currentStatus !== "นำจ่ายสำเร็จ") {
          const opts = { // ถามผู้ใช้ว่าต้องการรับการแจ้งเตือนหรือไม่
            reply_markup: {
              inline_keyboard: [
                [
                  { text: "รับแจ้งเตือน", callback_data: `subscribe:${text}:${chatId}` },
                  { text: "ไม่รับแจ้งเตือน", callback_data: "nosubscribe" }
                ]
              ]
            }
          };
          sendTelegramMessage(chatId, "ต้องการให้เราแจ้งเตือนเมื่อสถานะพัสดุเปลี่ยนแปลงหรือไม่?", opts);
        }
      }
    });
  }
});

// จัดการเมื่อผู้ใช้กดปุ่มสมัคร/ไม่สมัครรับการแจ้งเตือน
bot.on('callback_query', (callbackQuery) => {
  const data = callbackQuery.data;
  const msg = callbackQuery.message;

  // ผู้ใช้กดปุ่ม "รับแจ้งเตือน
  if (data.startsWith("subscribe:")) {
    const parts = data.split(":");
    const trackingNumber = parts[1];
    const chatId = parts[2];
    const key = `${chatId}_${trackingNumber}`;

    subscriptions[key] = { chatId, trackingNumber, lastStatus: "" };

    bot.answerCallbackQuery(callbackQuery.id, { text: "เลือกรับการแจ้งเตือนแล้ว!" });
    sendTelegramMessage(chatId, "เราจะส่งการแจ้งเตือนให้คุณเมื่อสถานะพัสดุเปลี่ยนแปลงค่ะ");
  } else if (data === "nosubscribe") {
    // ผู้ใช้กดปุ่ม "ไม่รับแจ้งเตือน"
    bot.answerCallbackQuery(callbackQuery.id, { text: "คุณเลือกไม่รับการแจ้งเตือน" });
  }
});

// ตั้งค่าการตรวจสอบสถานะพัสดุทุก 30 วินาที
setInterval(() => {
  for (let key in subscriptions) {
    const { chatId, trackingNumber, lastStatus } = subscriptions[key];
    // ค้นหาสถานะพัสดุจากฐานข้อมูล
    db.query("SELECT status FROM parcels WHERE tracking_number = ?", [trackingNumber], (err, results) => {
      if (err) {
        console.error("Error in subscription query:", err);
      } else if (results.length > 0) {
        let currentStatus = results[0].status;
        if (currentStatus !== lastStatus) {
            // อัปเดตสถานะล่าสุดและส่งแจ้งเตือน
          subscriptions[key].lastStatus = currentStatus;
          sendTelegramMessage(chatId, `Status : ${trackingNumber} Update: ${currentStatus}`);
          // ถ้าพัสดุถึงมือผู้รับแล้ว ให้ลบออกจากระบบแจ้งเตือน
          if (currentStatus === "นำจ่ายสำเร็จ") {
            delete subscriptions[key];
          }
        }
      }
    });
  }
}, 30000);
