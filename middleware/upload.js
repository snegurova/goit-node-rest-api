import multer from 'multer';
import path from 'path';
import HttpError from '../helpers/HttpError.js';

const tempDir = path.resolve('temp');

const upload = multer({
  dest: tempDir,
  limits: {
    fileSize: 1024 * 1024 * 5,
  },
  fileFilter: (_, file, callback) => {
    if (!file.mimetype.startsWith('image/')) {
      callback(HttpError(400, 'Only image files are allowed'));
      return;
    }

    callback(null, true);
  },
});

export default upload;
