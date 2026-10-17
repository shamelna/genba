const admin = require('firebase-admin')

admin.initializeApp()

exports.teachableWebhook = require('./webhook').teachableWebhook
exports.nightlyTeachableSync = require('./nightlySync').nightlyTeachableSync
exports.manualSync = require('./nightlySync').manualSync
exports.refreshDashboardStats = require('./nightlySync').refreshDashboardStats
exports.diagnoseStudent = require('./nightlySync').diagnoseStudent
exports.repairAllUserLinks = require('./nightlySync').repairAllUserLinks
exports.listAssessments = require('./nightlySync').listAssessments
exports.debugLectures = require('./nightlySync').debugLectures
exports.onAppProgressUpdate = require('./appProgressSync').onAppProgressUpdate
exports.syncExistingAppProgress = require('./syncExistingAppProgress').syncExistingAppProgress
