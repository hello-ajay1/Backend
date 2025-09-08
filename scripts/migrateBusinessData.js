const mongoose = require('mongoose');
const Business = require('../models/Bussiness');

// Database connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/sindisahib', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected for migration');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Migration function
const migrateBusinessData = async () => {
  try {
    console.log('🔄 Starting business data migration...');
    
    // Find all businesses
    const businesses = await Business.find({});
    console.log(`📊 Found ${businesses.length} businesses to check`);
    
    let migrated = 0;
    
    for (const business of businesses) {
      let needsUpdate = false;
      const updateData = {};
      
      // Ensure images array exists
      if (!business.images) {
        updateData.images = [];
        needsUpdate = true;
      }
      
      // Ensure materialImages array exists
      if (!business.materialImages) {
        updateData.materialImages = [];
        needsUpdate = true;
      }
      
      // If business has image but empty images array, migrate image to images array
      if (business.image && business.image.trim() !== '' && 
          (!business.images || business.images.length === 0)) {
        updateData.images = [business.image];
        needsUpdate = true;
        console.log(`📸 Migrating image for business: ${business.name}`);
      }
      
      // If business has materialImage but empty materialImages array, migrate
      if (business.materialImage && business.materialImage.trim() !== '' && 
          (!business.materialImages || business.materialImages.length === 0)) {
        updateData.materialImages = [business.materialImage];
        needsUpdate = true;
        console.log(`🔧 Migrating material image for business: ${business.name}`);
      }
      
      // Update the business if needed
      if (needsUpdate) {
        await Business.findByIdAndUpdate(business._id, updateData);
        migrated++;
        console.log(`✅ Updated business: ${business.name}`);
      }
    }
    
    console.log(`🎉 Migration completed! Updated ${migrated} businesses`);
    
    // Verify migration
    const verifyBusinesses = await Business.find({});
    let withImages = 0;
    let withMaterialImages = 0;
    
    for (const business of verifyBusinesses) {
      if (business.images && business.images.length > 0) {
        withImages++;
      }
      if (business.materialImages && business.materialImages.length > 0) {
        withMaterialImages++;
      }
    }
    
    console.log(`📈 Verification results:`);
    console.log(`   - Businesses with images: ${withImages}`);
    console.log(`   - Businesses with material images: ${withMaterialImages}`);
    
  } catch (error) {
    console.error('❌ Migration error:', error);
  }
};

// Run migration
const runMigration = async () => {
  await connectDB();
  await migrateBusinessData();
  await mongoose.connection.close();
  console.log('🔌 Database connection closed');
  process.exit(0);
};

// Execute if run directly
if (require.main === module) {
  runMigration();
}

module.exports = { migrateBusinessData };
