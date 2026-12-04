const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { AppError } = require('../utils/apiResponse');
const { usesRemoteStore, saveBuffer } = require('../utils/fileStore');

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const createDiskStorage = (subfolder) =>
  multer.diskStorage({
    destination: (req, file, cb) => {
      const targetDir = path.join(__dirname, '..', '..', 'uploads', subfolder);
      ensureDir(targetDir);
      cb(null, targetDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const safeBase = path
        .basename(file.originalname, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 40);
      const userId = req.user ? req.user._id.toString() : 'anon';
      cb(null, `${userId}-${Date.now()}-${safeBase}${ext}`);
    }
  });

const pdfFileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (file.mimetype === 'application/pdf' && ext === '.pdf') {
    return cb(null, true);
  }
  return cb(new AppError('Only PDF files (.pdf) are allowed for resumes.', 400));
};

const imageFileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedMimes.includes(file.mimetype) && allowedExts.includes(ext)) {
    return cb(null, true);
  }
  return cb(new AppError('Only JPG, JPEG, PNG, or WEBP images are allowed.', 400));
};

const buildFilename = (req, file) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const safeBase = path
    .basename(file.originalname, ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  const userId = req.user ? req.user._id.toString() : 'anon';
  return `${userId}-${Date.now()}-${safeBase}${ext}`;
};

const persistMemoryUpload = (subfolder) => async (req, res, next) => {
  if (!req.file || !usesRemoteStore()) return next();
  try {
    const filename = buildFilename(req, req.file);
    const key = `uploads/${subfolder}/${filename}`;
    await saveBuffer({ key, mime: req.file.mimetype, buffer: req.file.buffer });
    req.file.filename = filename;
    req.file.path = path.join(require('os').tmpdir(), filename);
    fs.writeFileSync(req.file.path, req.file.buffer);
    return next();
  } catch (err) {
    return next(err);
  }
};

const asUploader = (multerInstance, subfolder) => ({
  single(fieldName) {
    const parse = multerInstance.single(fieldName);
    const persist = persistMemoryUpload(subfolder);
    return (req, res, next) => {
      parse(req, res, (err) => {
        if (err) return next(err);
        return persist(req, res, next);
      });
    };
  }
});

const uploadResume = asUploader(
  multer({
    storage: usesRemoteStore() ? multer.memoryStorage() : createDiskStorage('resumes'),
    fileFilter: pdfFileFilter,
    limits: { fileSize: 4 * 1024 * 1024 } // 4 MB, under Vercel's request limit
  }),
  'resumes'
);

const uploadAvatar = asUploader(
  multer({
    storage: usesRemoteStore() ? multer.memoryStorage() : createDiskStorage('avatars'),
    fileFilter: imageFileFilter,
    limits: { fileSize: 2 * 1024 * 1024 } // 2 MB
  }),
  'avatars'
);

const uploadLogo = asUploader(
  multer({
    storage: usesRemoteStore() ? multer.memoryStorage() : createDiskStorage('logos'),
    fileFilter: imageFileFilter,
    limits: { fileSize: 2 * 1024 * 1024 } // 2 MB
  }),
  'logos'
);

module.exports = { uploadResume, uploadAvatar, uploadLogo };
