const express = require('express');
const router = express.Router();
const aiController = require('./../controllers/aicontroller');

router.post('/generate-itinerary', aiController.generateItinerary);

module.exports = router;