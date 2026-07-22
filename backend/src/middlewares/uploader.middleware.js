import multer from 'multer'

// Keep uploads in memory — we immediately forward them to the ML service.
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
})
