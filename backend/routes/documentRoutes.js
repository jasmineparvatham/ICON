const express = require('express');
const router = express.Router({ mergeParams: true }); // to access :projectId
const { createDocument, getProjectDocuments, getDocumentById, updateDocument, deleteDocument } = require('../controllers/documentController');
const { protect } = require('../middleware/auth');
const { checkPermission } = require('../middleware/rbac');

// Base route: /api/projects/:projectId/documents
router.route('/')
  .post(protect, checkPermission('EDIT_DOCUMENT'), createDocument)
  .get(protect, getProjectDocuments);

// These routes will actually be mounted at /api/documents (so we shouldn't use :projectId in the path here if we mount globally)
// Let's create a separate router for /api/documents if we need it, OR we can mount everything under /api/projects/:projectId/documents/:id
router.route('/:id')
  .get(protect, getDocumentById)
  .put(protect, checkPermission('EDIT_DOCUMENT'), updateDocument)
  .delete(protect, checkPermission('MANAGE_DOCUMENTATION'), deleteDocument);

module.exports = router;
