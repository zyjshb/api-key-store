import Database from 'better-sqlite3'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import bcrypt from 'bcryptjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const db = new Database(join(__dirname, 'data.db'))

db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT DEFAULT 'user',
    created_at INTEGER DEFAULT (unixepoch())
  );
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    provider TEXT NOT NULL,
    description TEXT DEFAULT '',
    price REAL NOT NULL,
    original_price REAL,
    quota TEXT DEFAULT '',
    icon TEXT DEFAULT '📦',
    gradient TEXT DEFAULT 'linear-gradient(135deg, #6b7280, #4b5563)',
    features TEXT DEFAULT '[]',
    stock INTEGER DEFAULT 999,
    created_at INTEGER DEFAULT (unixepoch())
  );
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    total REAL NOT NULL,
    status TEXT DEFAULT 'paid',
    created_at INTEGER DEFAULT (unixepoch()),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
  CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    quantity INTEGER DEFAULT 1,
    price REAL NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id)
  );
  CREATE TABLE IF NOT EXISTS api_keys (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    order_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    product_name TEXT NOT NULL,
    key TEXT NOT NULL,
    created_at INTEGER DEFAULT (unixepoch()),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (order_id) REFERENCES orders(id)
  );
`)

const count = db.prepare('SELECT COUNT(*) as c FROM products').get()
if (count.c === 0) {
  const insert = db.prepare('INSERT INTO products (name, category, provider, description, price, original_price, quota, icon, gradient, features) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')

  const seed = [
    ['OpenAI API Key', 'ai-ml', 'OpenAI', '访问 GPT-4o、GPT-4、DALL·E 等全部 OpenAI 模型。', 5, 8, '1,000 req/mo', '🧠', 'linear-gradient(135deg, #10a37f, #1a7f64)', '["全部 GPT 模型访问","1000 requests / 月","DALL·E 图像生成","Whisper 语音转文字","99.9% 服务可用性"]'],
    ['Claude API Key', 'ai-ml', 'Anthropic', '访问 Claude Opus、Sonnet、Haiku 系列模型。', 8, 12, '1,500 req/mo', '📝', 'linear-gradient(135deg, #d97706, #b45309)', '["Claude 全系列模型","200K tokens 上下文","1500 requests / 月","图像理解能力","优先技术支持"]'],
    ['Google Gemini Key', 'ai-ml', 'Google', 'Gemini 2.5 Pro/Flash 模型。', 3, null, '2,000 req/mo', '🌐', 'linear-gradient(135deg, #4285f4, #3367d6)', '["Gemini 全系列模型","多模态输入支持","2000 requests / 月","Google Cloud 集成","免费技术支持"]'],
    ['Google Search API', 'search', 'Google', 'Google Custom Search JSON API。', 10, 15, '1,000 queries/day', '🔎', 'linear-gradient(135deg, #ea4335, #c5221f)', '["每日 1000 次查询","图片搜索支持","结构化结果返回","多语言搜索","SSL 加密传输"]'],
    ['SerpAPI Key', 'search', 'SerpAPI', '统一的搜索引擎 API。', 15, null, '100 searches/mo', '⚡', 'linear-gradient(135deg, #7c3aed, #6d28d9)', '["100 次搜索 / 月","多引擎支持","自动代理轮换","结构化 JSON 输出","地理位置定位"]'],
    ['AWS API Key', 'cloud', 'Amazon Web Services', 'AWS 全套云服务 API 访问密钥。', 25, 30, '$100 credit/mo', '☁️', 'linear-gradient(135deg, #ff9900, #e68a00)', '["200+ 云服务访问","每月 $100 信用额度","S3 存储包含","Lambda 函数支持","CloudWatch 监控"]'],
    ['Azure API Key', 'cloud', 'Microsoft Azure', '微软 Azure 云服务 API。', 20, null, '$80 credit/mo', '🔷', 'linear-gradient(135deg, #0078d4, #005a9e)', '["Azure 全栈服务","Azure OpenAI 包含","每月 $80 信用额度","企业级安全保障","24/7 技术支持"]'],
    ['Weather API Key', 'data', 'OpenWeather', '全球天气数据 API。', 2, null, '10,000 calls/day', '🌤️', 'linear-gradient(135deg, #06b6d4, #0891b2)', '["实时天气数据","7 天天气预报","历史数据查询","空气质量指数","10000 calls / 天"]'],
    ['News API Key', 'data', 'NewsAPI', '全球新闻聚合 API。', 4, 6, '500 req/day', '📰', 'linear-gradient(135deg, #f59e0b, #d97706)', '["500 请求 / 天","80,000+ 新闻源","多语言支持","关键词过滤","文章全文检索"]'],
    ['Stripe API Key', 'payment', 'Stripe', '全球领先的支付处理平台 API。', 12, null, '按交易量计费', '💳', 'linear-gradient(135deg, #635bff, #4f46e5)', '["支付处理接入","订阅管理","发票系统","欺诈检测","全球 135+ 货币"]'],
  ]

  const tx = db.transaction(() => { for (const row of seed) insert.run(...row) })
  tx()

  const hash = bcrypt.hashSync('admin', 10)
  db.prepare('INSERT OR IGNORE INTO users (email, password, name, role) VALUES (?, ?, ?, ?)').run('admin@api.com', hash, 'Admin', 'admin')
}

export default db
