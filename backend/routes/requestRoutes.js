const express = require('express');
const router = express.Router();
const { getMyRequests, getMyOutgoingRequests, sendJoinRequest, sendInvite, sendCollabRequest, respondToRequest } = require('../controllers/requestController');
const { protect } = require('../middleware/auth');

router.route('/').get(protect, getMyRequests);
router.route('/outgoing').get(protect, getMyOutgoingRequests);
router.route('/join').post(protect, sendJoinRequest);
router.route('/invite').post(protect, sendInvite);
router.route('/collab').post(protect, sendCollabRequest);
router.put('/:requestId', protect, respondToRequest);

module.exports = router;
