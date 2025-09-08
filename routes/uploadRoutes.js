 // const express = require('express');
// const multer = require('multer');
// const path = require('path');
// const router = express.Router();

// // Set up multer storage
// const storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, 'uploads/'); // Make sure this folder exists in your backend root
//   },
//   filename: function (req, file, cb) {
//     cb(null, Date.now() + '-' + file.originalname);
//   }
// });
// const upload = multer({ storage: storage });

// // POST /api/upload
// router.post('/', upload.array('photos', 10), (req, res) => {
//   if (!req.files || req.files.length === 0) {
//     return res.status(400).json({ error: 'No files uploaded' });
//   }
//   const fileInfos = req.files.map(file => ({
//     filename: file.filename,
//     url: `/uploads/${file.filename}`
//   }));
//   res.json({ files: fileInfos });
// });

// module.exports = router;

const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const router = express.Router();

// ✅ Ensure uploads folder exists
const uploadFolder = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder);
}

// ✅ Set up multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadFolder); // uploads/ folder path
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// ✅ POST /api/upload
router.post('/', upload.array('photos', 10), (req, res) => {
  console.log('➡️ Upload endpoint hit');

  if (!req.files || req.files.length === 0) {
    console.log('❌ No files uploaded');
    return res.status(400).json({ error: 'No files uploaded' });
  }

  const fileInfos = req.files.map(file => ({
    filename: file.filename,
    url: `/uploads/${file.filename}` // Will be accessible via: http://localhost:5000/uploads/<filename>
  }));

  console.log('✅ Files uploaded:', fileInfos);

  res.status(200).json({ message: 'Files uploaded successfully', files: fileInfos });
});


// Add this middleware to serve uploaded images
router.use('/uploads', express.static(uploadFolder));

// Serve uploaded images
router.get('/uploads/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(uploadFolder, filename);

  fs.access(filePath, fs.constants.F_OK, (err) => {
    if (err) {
      console.error(`❌ File not found: ${filePath}`);
      return res.status(404).json({ error: 'File not found' });
    }

    res.sendFile(filePath, (err) => {
      if (err) {
        console.error(`❌ Failed to send file: ${filePath}`);
        return res.status(500).json({ error: 'Failed to send file' });
      }
    });
  });
});


module.exports = router;
