// const express = require('express');
// const router = express.Router();
// const Business = require('../models/Bussiness');
// const multer = require('multer');
// const fs = require('fs');
// const path = require('path');

// // Ensure uploads folder exists
// const uploadFolder = path.join(__dirname, '..', 'uploads');
// if (!fs.existsSync(uploadFolder)) {
//   fs.mkdirSync(uploadFolder);
// }

// // Set up multer storage
// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, uploadFolder);
//   },
//   filename: function (req, file, cb) {
//     cb(null, Date.now() + '-' + file.originalname);
//   }
// });

// // Configure multer upload
// const upload = multer({ storage: storage });

// // POST - Add new business with multipart/form-data support
// router.post('/', upload.fields([
//   { name: 'businessImages', maxCount: 10 },
//   { name: 'materialImages', maxCount: 10 }
// ]), async (req, res) => {
//   try {
//     console.log('📝 Received business form data');
    
//     // Extract business data from form fields
//     const businessData = { ...req.body };
    
//     // Debug: Log received data
//     console.log('📦 Form data received:', businessData);
//     console.log('📦 Files received:', req.files ? Object.keys(req.files) : 'No files');
//     console.log('📦 Required fields check:', {
//       name: Boolean(businessData.name),
//       description: Boolean(businessData.description),
//       category: Boolean(businessData.category),
//       address: Boolean(businessData.address),
//       phone: Boolean(businessData.phone),
//       email: Boolean(businessData.email)
//     });
    
//     // Validate required fields
//     const { name, description, category, address, phone, email } = businessData;
//     if (!name || !description || !category || !address || !phone || !email) {
//       console.log('❌ Missing required fields:', {
//         name: Boolean(name),
//         description: Boolean(description),
//         category: Boolean(category),
//         address: Boolean(address),
//         phone: Boolean(phone),
//         email: Boolean(email)
//       });
//       return res.status(400).json({ 
//         error: 'Missing required fields',
//         required: ['name', 'description', 'category', 'address', 'phone', 'email'],
//         received: Object.keys(businessData)
//       });
//     }

//     // Initialize image arrays
//     businessData.images = [];
//     businessData.materialImages = [];
    
//     // Process business logo images
//     if (req.files && req.files.businessImages) {
//       console.log(`📸 Processing ${req.files.businessImages.length} business images`);
      
//       // Save each uploaded business image and store its URL
//       req.files.businessImages.forEach(file => {
//         const imageUrl = `/uploads/${file.filename}`;
//         businessData.images.push(imageUrl);
//         console.log(`📸 Saved business image: ${imageUrl}`);
//       });
//     }
    
//     // Process material images
//     if (req.files && req.files.materialImages) {
//       console.log(`🔧 Processing ${req.files.materialImages.length} material images`);
      
//       // Save each uploaded material image and store its URL
//       req.files.materialImages.forEach(file => {
//         const imageUrl = `/uploads/${file.filename}`;
//         businessData.materialImages.push(imageUrl);
//         console.log(`🔧 Saved material image: ${imageUrl}`);
//       });
//     }
    
//     // Process existing material URLs if provided
//     if (businessData.existingMaterialUrls) {
//       try {
//         const existingUrls = JSON.parse(businessData.existingMaterialUrls);
//         if (Array.isArray(existingUrls)) {
//           businessData.materialImages = [...businessData.materialImages, ...existingUrls];
//           console.log(`🔧 Added ${existingUrls.length} existing material image URLs`);
//         }
//         // Remove the temporary field
//         delete businessData.existingMaterialUrls;
//       } catch (error) {
//         console.error('❌ Error parsing existingMaterialUrls:', error);
//       }
//     }
    
//     // Set main image from images array if available
//     if (businessData.images.length > 0) {
//       businessData.image = businessData.images[0];
//     }

//     console.log('📸 Final business images count:', businessData.images.length);
//     console.log('🔧 Final material images count:', businessData.materialImages.length);
    
//     // Create and save the business
//     const business = new Business(businessData);
//     const savedBusiness = await business.save();
    
//     console.log('✅ Business saved successfully with ID:', savedBusiness._id);
    
//     // Add full URLs to the response for frontend use
//     const baseUrl = `${req.protocol}://${req.get('host')}`;
    
//     // Format the response with full image URLs
//     const responseData = savedBusiness.toObject();
    
//     // Process business images
//     if (responseData.images && responseData.images.length > 0) {
//       responseData.images = responseData.images.map(img => {
//         if (!img) return '';
//         if (img.startsWith('data:') || img.startsWith('http')) {
//           return img; // Already a full URL or base64
//         } else {
//           // Ensure path starts with /
//           const imgPath = img.startsWith('/') ? img : `/${img}`;
//           return `${baseUrl}${imgPath}`;
//         }
//       }).filter(Boolean);
//     }
    
//     // Process material images
//     if (responseData.materialImages && responseData.materialImages.length > 0) {
//       responseData.materialImages = responseData.materialImages.map(img => {
//         if (!img) return '';
//         if (img.startsWith('data:') || img.startsWith('http')) {
//           return img; // Already a full URL or base64
//         } else {
//           // Ensure path starts with /
//           const imgPath = img.startsWith('/') ? img : `/${img}`;
//           return `${baseUrl}${imgPath}`;
//         }
//       }).filter(Boolean);
//     }
    
//     // Also update the legacy image field
//     if (responseData.image && !responseData.image.startsWith('data:') && !responseData.image.startsWith('http')) {
//       const imgPath = responseData.image.startsWith('/') ? responseData.image : `/${responseData.image}`;
//       responseData.image = `${baseUrl}${imgPath}`;
//     }
    
//     res.status(201).json(responseData);
//   } catch (error) {
//     console.error('❌ Error saving business:', error);
//     res.status(500).json({ 
//       error: 'Failed to save business',
//       details: error.message 
//     });
//   }
// });

// // PATCH - Toggle business block status
// router.patch('/:id/toggle-block', async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { isBlocked } = req.body;
    
//     if (typeof isBlocked !== 'boolean') {
//       return res.status(400).json({ error: 'isBlocked must be a boolean value' });
//     }
    
//     const updatedBusiness = await Business.findByIdAndUpdate(
//       id,
//       { isBlocked },
//       { new: true }
//     );
    
//     if (!updatedBusiness) {
//       return res.status(404).json({ error: 'Business not found' });
//     }
    
//     console.log(`✅ Business ${isBlocked ? 'blocked' : 'unblocked'} successfully:`, updatedBusiness.name);
//     res.json(updatedBusiness);
//   } catch (error) {
//     console.error('❌ Error updating business block status:', error);
//     res.status(500).json({ 
//       error: 'Failed to update business block status',
//       details: error.message 
//     });
//   }
// });

// // PATCH - Toggle business approval status
// router.patch('/:id/toggle-approval', async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { isApproved } = req.body;
    
//     if (typeof isApproved !== 'boolean') {
//       return res.status(400).json({ error: 'isApproved must be a boolean value' });
//     }
    
//     const updatedBusiness = await Business.findByIdAndUpdate(
//       id,
//       { isApproved },
//       { new: true }
//     );
    
//     if (!updatedBusiness) {
//       return res.status(404).json({ error: 'Business not found' });
//     }
    
//     console.log(`✅ Business ${isApproved ? 'approved' : 'unapproved'} successfully:`, updatedBusiness.name);
//     res.json(updatedBusiness);
//   } catch (error) {
//     console.error('❌ Error updating business approval status:', error);
//     res.status(500).json({ 
//       error: 'Failed to update business approval status',
//       details: error.message 
//     });
//   }
// });

// // GET - Fetch all businesses (must come before /:id route)
// router.get('/', async (req, res) => {
//   try {
//     const { admin } = req.query;
//     console.log('📋 Fetching all businesses...');
    
//     let query = {};
    
//     // If admin query is present, show all businesses; otherwise only approved
//     if (admin !== 'true') {
//       query.isApproved = true;
//     }
    
//     const businesses = await Business.find(query);
//     console.log(`📊 Retrieved ${businesses.length} businesses from database`);
    
//     // Normalize data structure for consistent frontend handling
//     const normalizedBusinesses = businesses.map(business => {
//       const businessObj = business.toObject();
//       const baseUrl = `${req.protocol}://${req.get('host')}`;
      
//       // Ensure images array exists and is populated
//       if (!businessObj.images) {
//         businessObj.images = [];
//       }
      
//       // If images array is empty but image field exists, use image field
//       if (businessObj.images.length === 0 && businessObj.image && businessObj.image.trim() !== '') {
//         businessObj.images = [businessObj.image];
//       }
      
//       // Ensure materialImages array exists
//       if (!businessObj.materialImages) {
//         businessObj.materialImages = [];
//       }
      
//       // If materialImages array is empty but materialImage field exists, use materialImage field
//       if (businessObj.materialImages.length === 0 && businessObj.materialImage && businessObj.materialImage.trim() !== '') {
//         businessObj.materialImages = [businessObj.materialImage];
//       }
      
//       // Convert relative image paths to full URLs
//       businessObj.images = businessObj.images.map(img => {
//         if (!img) return '';
//         if (img.startsWith('data:') || img.startsWith('http')) {
//           return img; // Already a full URL or base64
//         } else {
//           // Ensure path starts with /
//           const imgPath = img.startsWith('/') ? img : `/${img}`;
//           return `${baseUrl}${imgPath}`;
//         }
//       }).filter(Boolean);
      
//       // Convert relative material image paths to full URLs
//       businessObj.materialImages = businessObj.materialImages.map(img => {
//         if (!img) return '';
//         if (img.startsWith('data:') || img.startsWith('http')) {
//           return img; // Already a full URL or base64
//         } else {
//           // Ensure path starts with /
//           const imgPath = img.startsWith('/') ? img : `/${img}`;
//           return `${baseUrl}${imgPath}`;
//         }
//       }).filter(Boolean);
      
//       // Also update the legacy image and materialImage fields
//       if (businessObj.image && !businessObj.image.startsWith('data:') && !businessObj.image.startsWith('http')) {
//         const imgPath = businessObj.image.startsWith('/') ? businessObj.image : `/${businessObj.image}`;
//         businessObj.image = `${baseUrl}${imgPath}`;
//       }
      
//       if (businessObj.materialImage && !businessObj.materialImage.startsWith('data:') && !businessObj.materialImage.startsWith('http')) {
//         const imgPath = businessObj.materialImage.startsWith('/') ? businessObj.materialImage : `/${businessObj.materialImage}`;
//         businessObj.materialImage = `${baseUrl}${imgPath}`;
//       }
      
//       return businessObj;
//     });
    
//     if (normalizedBusinesses.length > 0) {
//       const firstBusiness = normalizedBusinesses[0];
//       console.log(`📸 First business has ${firstBusiness.images ? firstBusiness.images.length : 0} images`);
//       if (firstBusiness.images && firstBusiness.images.length > 0) {
//         console.log(`📸 First image format: ${firstBusiness.images[0].substring(0, 30)}...`);
//       }
//       if (firstBusiness.materialImages && firstBusiness.materialImages.length > 0) {
//         console.log(`🔧 First business has ${firstBusiness.materialImages.length} material images`);
//         console.log(`🔧 First material image format: ${firstBusiness.materialImages[0].substring(0, 30)}...`);
//       }
//     }
    
//     res.json(normalizedBusinesses);
//   } catch (error) {
//     console.error('Error fetching businesses:', error);
//     res.status(500).json({ message: 'Server error' });
//   }
// });

// // GET - Get business statistics (must come before /:id route)
// router.get('/stats/overview', async (req, res) => {
//   try {
//     const totalBusinesses = await Business.countDocuments();
//     const businessesByCategory = await Business.aggregate([
//       {
//         $group: {
//           _id: '$category',
//           count: { $sum: 1 }
//         }
//       },
//       {
//         $sort: { count: -1 }
//       }
//     ]);
    
//     const recentBusinesses = await Business.find()
//       .sort({ createdAt: -1 })
//       .limit(5);

//     res.json({
//       total: totalBusinesses,
//       byCategory: businessesByCategory,
//       recent: recentBusinesses
//     });
//   } catch (error) {
//     console.error('Error fetching business stats:', error);
//     res.status(500).json({ error: 'Failed to fetch business statistics' });
//   }
// });

// // GET - Get businesses by category (must come before /:id route)
// router.get('/category/:category', async (req, res) => {
//   try {
//     const businesses = await Business.find({ category: req.params.category }).sort({ createdAt: -1 });
//     res.json(businesses);
//   } catch (error) {
//     console.error('Error fetching businesses by category:', error);
//     res.status(500).json({ error: 'Failed to fetch businesses by category' });
//   }
// });

// // GET - Search businesses (must come before /:id route)
// router.get('/search/:query', async (req, res) => {
//   try {
//     const query = req.params.query;
//     const businesses = await Business.find({
//       $or: [
//         { name: { $regex: query, $options: 'i' } },
//         { description: { $regex: query, $options: 'i' } },
//         { category: { $regex: query, $options: 'i' } }
//       ]
//     }).sort({ 
//       isApproved: -1, // Approved businesses first
//       createdAt: -1   // Then by creation date
//     });
//     res.json(businesses);
//   } catch (error) {
//     console.error('Error searching businesses:', error);
//     res.status(500).json({ error: 'Failed to search businesses' });
//   }
// });

// // GET - Fetch business by ID (must come last)
// router.get('/:id', async (req, res) => {
//   try {
//     const business = await Business.findById(req.params.id);
//     if (!business) {
//       return res.status(404).json({ error: 'Business not found' });
//     }
    
//     // Convert to object and normalize image URLs
//     const businessObj = business.toObject();
//     const baseUrl = `${req.protocol}://${req.get('host')}`;
    
//     // Ensure images array exists and is populated
//     if (!businessObj.images) {
//       businessObj.images = [];
//     }
    
//     // If images array is empty but image field exists, use image field
//     if (businessObj.images.length === 0 && businessObj.image && businessObj.image.trim() !== '') {
//       businessObj.images = [businessObj.image];
//     }
    
//     // Ensure materialImages array exists
//     if (!businessObj.materialImages) {
//       businessObj.materialImages = [];
//     }
    
//     // If materialImages array is empty but materialImage field exists, use materialImage field
//     if (businessObj.materialImages.length === 0 && businessObj.materialImage && businessObj.materialImage.trim() !== '') {
//       businessObj.materialImages = [businessObj.materialImage];
//     }
    
//     // Convert relative image paths to full URLs
//     businessObj.images = businessObj.images.map(img => {
//       if (!img) return '';
//       if (img.startsWith('data:') || img.startsWith('http')) {
//         return img; // Already a full URL or base64
//       } else {
//         // Ensure path starts with /
//         const imgPath = img.startsWith('/') ? img : `/${img}`;
//         return `${baseUrl}${imgPath}`;
//       }
//     }).filter(Boolean);
    
//     // Convert relative material image paths to full URLs
//     businessObj.materialImages = businessObj.materialImages.map(img => {
//       if (!img) return '';
//       if (img.startsWith('data:') || img.startsWith('http')) {
//         return img; // Already a full URL or base64
//       } else {
//         // Ensure path starts with /
//         const imgPath = img.startsWith('/') ? img : `/${img}`;
//         return `${baseUrl}${imgPath}`;
//       }
//     }).filter(Boolean);
    
//     // Also update the legacy image and materialImage fields
//     if (businessObj.image && !businessObj.image.startsWith('data:') && !businessObj.image.startsWith('http')) {
//       const imgPath = businessObj.image.startsWith('/') ? businessObj.image : `/${businessObj.image}`;
//       businessObj.image = `${baseUrl}${imgPath}`;
//     }
    
//     if (businessObj.materialImage && !businessObj.materialImage.startsWith('data:') && !businessObj.materialImage.startsWith('http')) {
//       const imgPath = businessObj.materialImage.startsWith('/') ? businessObj.materialImage : `/${businessObj.materialImage}`;
//       businessObj.materialImage = `${baseUrl}${imgPath}`;
//     }
    
//     res.json(businessObj);
//   } catch (error) {
//     console.error('Error fetching business:', error);
//     res.status(500).json({ error: 'Failed to fetch business' });
//   }
// });

// // PUT - Update business
// router.put('/:id', async (req, res) => {
//   try {
//     // Set main image from images array if available
//     const updateData = { ...req.body };
//     if (updateData.images && updateData.images.length > 0 && !updateData.image) {
//       updateData.image = updateData.images[0];
//     }

//     const updatedBusiness = await Business.findByIdAndUpdate(
//       req.params.id,
//       updateData,
//       { new: true }
//     );
//     if (!updatedBusiness) {
//       return res.status(404).json({ error: 'Business not found' });
//     }
//     console.log('✅ Business updated successfully:', updatedBusiness.name);
//     res.json(updatedBusiness);
//   } catch (error) {
//     console.error('Error updating business:', error);
//     res.status(500).json({ error: 'Failed to update business' });
//   }
// });

// // DELETE - Delete a business
// router.delete('/:id', async (req, res) => {
//   try {
//     const deletedBusiness = await Business.findByIdAndDelete(req.params.id);
//     if (!deletedBusiness) {
//       return res.status(404).json({ error: 'Business not found' });
//     }
//     res.json({ message: 'Business deleted successfully' });
//   } catch (error) {
//     console.error('Error deleting business:', error);
//     res.status(500).json({ error: 'Failed to delete business' });
//   }
// });

// module.exports = router;

const express = require('express');
const router = express.Router();
const Business = require('../models/Bussiness');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

// Ensure uploads folder exists
const uploadFolder = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder);
}

// Multer storage config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadFolder),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

// POST - Add new business
router.post('/', upload.fields([
  { name: 'businessImages', maxCount: 10 },
  { name: 'materialImages', maxCount: 10 }
]), async (req, res) => {
  try {
    const businessData = { ...req.body };
    businessData.images = [];
    businessData.materialImages = [];

    // Business images
    if (req.files?.businessImages) {
      req.files.businessImages.forEach(file => {
        businessData.images.push(`/uploads/${file.filename}`);
      });
    }

    // Material images
    if (req.files?.materialImages) {
      req.files.materialImages.forEach(file => {
        businessData.materialImages.push(`/uploads/${file.filename}`);
      });
    }

    // Existing material URLs
    if (businessData.existingMaterialUrls) {
      try {
        const existingUrls = JSON.parse(businessData.existingMaterialUrls);
        if (Array.isArray(existingUrls)) {
          businessData.materialImages.push(...existingUrls);
        }
        delete businessData.existingMaterialUrls;
      } catch (err) {
        console.error('Error parsing existingMaterialUrls:', err);
      }
    }

    // Set main image
    if (businessData.images.length > 0) {
      businessData.image = businessData.images[0];
    }

    const business = new Business(businessData);
    const savedBusiness = await business.save();

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const responseData = savedBusiness.toObject();

    // Convert image paths to full URLs
    const processUrls = arr => arr.map(img => img.startsWith('/') ? `${baseUrl}${img}` : img).filter(Boolean);
    if (responseData.images) responseData.images = processUrls(responseData.images);
    if (responseData.materialImages) responseData.materialImages = processUrls(responseData.materialImages);
    if (responseData.image && !responseData.image.startsWith('http')) responseData.image = `${baseUrl}${responseData.image}`;

    res.status(201).json(responseData);
  } catch (error) {
    console.error('Error saving business:', error);
    res.status(500).json({ error: 'Failed to save business', details: error.message });
  }
});

// PATCH - Toggle block status
router.patch('/:id/toggle-block', async (req, res) => {
  try {
    const { id } = req.params;
    const { isBlocked } = req.body;
    if (typeof isBlocked !== 'boolean') return res.status(400).json({ error: 'isBlocked must be boolean' });

    const updated = await Business.findByIdAndUpdate(id, { isBlocked }, { new: true });
    if (!updated) return res.status(404).json({ error: 'Business not found' });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update block status', details: error.message });
  }
});

// PATCH - Toggle approval
router.patch('/:id/toggle-approval', async (req, res) => {
  try {
    const { id } = req.params;
    const { isApproved } = req.body;
    if (typeof isApproved !== 'boolean') return res.status(400).json({ error: 'isApproved must be boolean' });

    const updated = await Business.findByIdAndUpdate(id, { isApproved }, { new: true });
    if (!updated) return res.status(404).json({ error: 'Business not found' });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update approval status', details: error.message });
  }
});

// GET - Fetch all businesses
router.get('/', async (req, res) => {
  try {
    const admin = req.query.admin === 'true';
    const query = admin ? {} : { isApproved: true };
    const businesses = await Business.find(query);

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const normalized = businesses.map(b => {
      const obj = b.toObject();
      obj.images = obj.images?.length ? obj.images.map(img => img.startsWith('/') ? `${baseUrl}${img}` : img) : (obj.image ? [`${baseUrl}${obj.image}`] : []);
      obj.materialImages = obj.materialImages?.length ? obj.materialImages.map(img => img.startsWith('/') ? `${baseUrl}${img}` : img) : (obj.materialImage ? [`${baseUrl}${obj.materialImage}`] : []);
      if (obj.image && !obj.image.startsWith('http')) obj.image = `${baseUrl}${obj.image}`;
      if (obj.materialImage && !obj.materialImage.startsWith('http')) obj.materialImage = `${baseUrl}${obj.materialImage}`;
      return obj;
    });

    res.json(normalized);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch businesses', details: error.message });
  }
});

// GET - Business stats
router.get('/stats/overview', async (req, res) => {
  try {
    const total = await Business.countDocuments();
    const byCategory = await Business.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    const recent = await Business.find().sort({ createdAt: -1 }).limit(5);
    res.json({ total, byCategory, recent });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch stats', details: error.message });
  }
});

// GET - By category
router.get('/category/:category', async (req, res) => {
  try {
    const businesses = await Business.find({ category: req.params.category }).sort({ createdAt: -1 });
    res.json(businesses);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch businesses by category', details: error.message });
  }
});

// GET - Search
router.get('/search/:query', async (req, res) => {
  try {
    const q = req.params.query;
    const businesses = await Business.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } }
      ]
    }).sort({ isApproved: -1, createdAt: -1 });
    res.json(businesses);
  } catch (error) {
    res.status(500).json({ error: 'Failed to search businesses', details: error.message });
  }
});

// GET - By ID
router.get('/:id', async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);
    if (!business) return res.status(404).json({ error: 'Business not found' });

    const obj = business.toObject();
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    obj.images = obj.images?.length ? obj.images.map(img => img.startsWith('/') ? `${baseUrl}${img}` : img) : (obj.image ? [`${baseUrl}${obj.image}`] : []);
    obj.materialImages = obj.materialImages?.length ? obj.materialImages.map(img => img.startsWith('/') ? `${baseUrl}${img}` : img) : (obj.materialImage ? [`${baseUrl}${obj.materialImage}`] : []);
    if (obj.image && !obj.image.startsWith('http')) obj.image = `${baseUrl}${obj.image}`;
    if (obj.materialImage && !obj.materialImage.startsWith('http')) obj.materialImage = `${baseUrl}${obj.materialImage}`;

    res.json(obj);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch business', details: error.message });
  }
});

// PUT - Update
router.put('/:id', async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (updateData.images?.length && !updateData.image) updateData.image = updateData.images[0];
    const updated = await Business.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!updated) return res.status(404).json({ error: 'Business not found' });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update business', details: error.message });
  }
});

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Business.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Business not found' });
    res.json({ message: 'Business deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete business', details: error.message });
  }
});

module.exports = router;
