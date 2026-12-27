import { Router } from 'express';
import multer from 'multer';
import auth from '../middleware/auth.js';
import * as c from '../controllers/posts.js';

const image = multer({
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, f, cb) => /^image\/(jpeg|png|gif|webp)$/.test(f.mimetype)
    ? cb(null, true) : cb(Object.assign(new Error('Only JPG, PNG, GIF or WEBP'), { status: 400 })),
}).single('image');

export default Router().use(auth)
  .get('/', c.list).post('/', image, c.create)
  .get('/:id', c.get).delete('/:id', c.remove)
  .post('/:id/like', c.like).post('/:id/comments', c.comment);
