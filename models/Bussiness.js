const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  address: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  website: { type: String },
<<<<<<< HEAD
  image: { type: String },
=======
  image: { type: String }, // Legacy field - kept for backward compatibility
  images: { 
    type: [String], 
    default: [],
    validate: {
      validator: function(v) {
        // Validate that URLs are properly formatted
        if (!v || v.length === 0) return true;
        return v.every(url => typeof url === 'string' && url.trim() !== '');
      },
      message: 'Business images must be valid URLs or paths'
    }
  }, // Array of business logo images
  materialImage: { type: String }, // Legacy field - kept for backward compatibility
  materialImages: { 
    type: [String], 
    default: [],
    validate: {
      validator: function(v) {
        // Validate that URLs are properly formatted
        if (!v || v.length === 0) return true;
        return v.every(url => typeof url === 'string' && url.trim() !== '');
      },
      message: 'Material images must be valid URLs or paths'
    }
  }, // Array of material images
>>>>>>> 8184d6a (Updated backend code)
  isBlocked: { type: Boolean, default: false },
  isApproved: { type: Boolean, default: false },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Virtual to get the main image (first image or fallback)
businessSchema.virtual('mainImage').get(function() {
  if (this.images && this.images.length > 0 && this.images[0] && this.images[0].trim() !== '') {
    return this.images[0];
  }
  return (this.image && this.image.trim() !== '') ? this.image : null;
});

// Virtual to get all valid images (combines business and material images)
businessSchema.virtual('allImages').get(function() {
  const businessImages = (this.images || []).filter(img => img && img.trim() !== '');
  const materialImages = (this.materialImages || []).filter(img => img && img.trim() !== '');
  return [...businessImages, ...materialImages];
});

// Virtual to check if business has any valid images
businessSchema.virtual('hasImages').get(function() {
  return (
    (this.images && this.images.length > 0 && this.images.some(img => img && img.trim() !== '')) ||
    (this.materialImages && this.materialImages.length > 0 && this.materialImages.some(img => img && img.trim() !== ''))
  );
});

module.exports = mongoose.model('Business', businessSchema);
