require('dotenv').config();

const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');

const starterCategories = [
  {
    name: 'Electronics',
    slug: 'electronics',
    description: 'Next-gen gadgets, ultra-crisp displays, and smart productivity hubs.',
    icon: 'Smartphone'
  },
  {
    name: 'Audio',
    slug: 'audio',
    description: 'Studio-grade headphones, earbuds, and acoustic speakers.',
    icon: 'Headphones'
  },
  {
    name: 'Gaming',
    slug: 'gaming',
    description: 'Mechanical keyboards, precision mice, and gaming gear.',
    icon: 'Gamepad2'
  },
  {
    name: 'Wearables',
    slug: 'wearables',
    description: 'Smartwatches, health trackers, and wearable technology.',
    icon: 'Watch'
  },
  {
    name: 'Lifestyle',
    slug: 'lifestyle',
    description: 'Ambient lighting, desk setups, and minimalist everyday technology.',
    icon: 'Sparkles'
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Chargers, cables, and magnetic power banks.',
    icon: 'Zap'
  }
];

const normalizeEmail = (value) => value.trim().toLowerCase();

const main = async () => {
  const mongoUri = process.env.MONGO_URI;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!mongoUri) throw new Error('MONGO_URI is required.');
  if (!adminEmail) throw new Error('ADMIN_EMAIL is required.');
  if (!adminPassword || adminPassword.length < 12) {
    throw new Error('ADMIN_PASSWORD is required and must be at least 12 characters.');
  }

  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });

  const email = normalizeEmail(adminEmail);
  let admin = await User.findOne({ email });

  if (admin) {
    admin.password = adminPassword;
    admin.role = 'admin';
    admin.isActive = true;
    await admin.save();
    console.log(`Promoted existing user and updated admin credentials: ${email}`);
  } else {
    admin = await User.create({
      name: 'Nexora Administrator',
      email,
      password: adminPassword,
      role: 'admin',
      isActive: true
    });
    console.log(`Created admin account: ${email}`);
  }

  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    await Category.insertMany(starterCategories);
    console.log(`Created ${starterCategories.length} starter categories.`);
  } else {
    console.log(`Existing categories retained (${categoryCount} found).`);
  }

  await mongoose.disconnect();
};

main().catch(async (error) => {
  console.error(`create-admin failed: ${error.message}`);
  await mongoose.disconnect();
  process.exit(1);
});
