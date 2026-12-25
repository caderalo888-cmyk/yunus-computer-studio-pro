// Run once from a trusted computer after Firebase Admin credentials are configured:
// node scripts/set-admin.js USER_UID
const admin = require("firebase-admin");
if (!process.argv[2]) throw new Error("Usage: node scripts/set-admin.js USER_UID");
admin.initializeApp({credential: admin.credential.applicationDefault()});
admin.auth().setCustomUserClaims(process.argv[2], {admin:true})
  .then(()=>{console.log("Admin access granted."); process.exit(0);})
  .catch(e=>{console.error(e);process.exit(1);});
