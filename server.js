const express = require('express');
const multer = require('multer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Configure Multer to use memory storage
// Using memory storage avoids writing files to disk (which is ideal for simple
// operations like this and standard practice for serverless/PaaS environments like Render)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// Define the endpoint for file upload
// 'file' must match the field name in the form-data request
app.post('/upload', upload.single('file'), (req, res) => {
    // Check if the file was successfully uploaded by multer
    if (!req.file) {
        // Use a 400 Bad Request if the required file part is missing
        return res.status(400).json({ error: 'No file found in the "file" field of form-data.' });
    }

    try {
        const file = req.file;

        // Log the received file details (optional, but good for debugging)
        console.log(`Received file: ${file.originalname}, Size: ${file.size} bytes, MimeType: ${file.mimetype}`);

        // 2. Set necessary response headers to return the file

        // Set Content-Type: tells the client what kind of data they are receiving
        res.set('Content-Type', file.mimetype);

        // Set Content-Disposition: instructs the browser to download the file
        // using its original name.
        res.set('Content-Disposition', `attachment; filename="${path.basename(file.originalname)}"`);
        
        // Disable content-transfer-encoding for simplicity, relying on express defaults
        // res.set('Content-Transfer-Encoding', 'binary');

        // 3. Send the file buffer back to the client
        res.send(file.buffer);

        console.log('File successfully echoed back to client.');

    } catch (error) {
        console.error('Error processing file upload:', error);
        // Use a 500 Internal Server Error for processing failures
        res.status(500).json({ error: 'An internal error occurred while processing the file.' });
    }
});

// Simple health check endpoint
app.get('/', (req, res) => {
    res.status(200).send('File Echo API is running. POST to /upload with form-data field "file".');
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Use POST to http://localhost:${PORT}/upload to test the file echo functionality.`);
});