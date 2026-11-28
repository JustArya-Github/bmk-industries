const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'data', 'products.json');
const products = JSON.parse(fs.readFileSync(filePath, 'utf8'));

const updatedProducts = products.map(p => ({
  ...p,
  features: Array.isArray(p.features) ? p.features.join('\n') : (p.features || ""),
  applications: Array.isArray(p.applications) ? p.applications.join('\n') : (p.applications || ""),
  specs: Array.isArray(p.specs) ? p.specs.join('\n') : (p.specs || "")
}));

fs.writeFileSync(filePath, JSON.stringify(updatedProducts, null, 2));
console.log('Successfully updated products.json');
