const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// S'assurer que le dossier uploads existe
// IMPORTANT: utiliser process.cwd() pour pointer vers le même dossier
// que celui servi par Express (backend_agence/uploads/)
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

console.log(' Dossier uploads:', uploadDir);

// Configuration MINIMALISTE de Multer
const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    console.log(' Fichier reçu:', file.originalname, '| Mimetype:', file.mimetype);
    
    const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Format non autorisé'));
    }
  }
});

// Route POST /api/upload - SIMPLE ET DIRECT
router.post('/', upload.single('image'), (req, res) => {
  console.log(' Upload reçu');
  console.log('File:', req.file);
  
  if (!req.file) {
    console.log('❌ Pas de fichier');
    return res.status(400).json({ message: 'Aucun fichier sélectionné' });
  }

  // Renommer le fichier avec son extension
  const ext = path.extname(req.file.originalname);
  const newFilename = Date.now() + ext;
  const newPath = path.join(uploadDir, newFilename);
  fs.renameSync(req.file.path, newPath);

  console.log(' Fichier sauvegardé:', newFilename);
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  console.log(' Upload baseUrl:', baseUrl);
  res.json({
    message: 'Image uploadée avec succès',
    imageUrl: `${baseUrl}/uploads/${newFilename}`
  });
});

// Gestion des erreurs
router.use((err, req, res, next) => {
  console.log('❌ Erreur:', err.message);
  res.status(400).json({ message: err.message });
});

module.exports = router;
