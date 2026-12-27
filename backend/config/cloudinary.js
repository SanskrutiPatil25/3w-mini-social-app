import { v2 as cloudinary } from 'cloudinary';
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});
export const upload = (buffer) => new Promise((resolve, reject) => {
  cloudinary.uploader.upload_stream({ folder: 'social' }, (e, r) => e ? reject(new Error(e.message)) : resolve(r.secure_url)).end(buffer);
});
