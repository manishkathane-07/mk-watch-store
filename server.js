require('dotenv').config();
const { createApp } = require('./src/app');

const PORT = Number(process.env.PORT || 3000);

createApp()
  .then((app) => {
    app.listen(PORT, () => {
      console.log('');
      console.log('=====================================================');
      console.log('  MK HOROLOGY — Luxury Watch Store Server Online');
      console.log(`  Storefront : http://localhost:${PORT}`);
      console.log(`  Admin      : http://localhost:${PORT}/admin`);
      console.log(`  Sitemap    : http://localhost:${PORT}/sitemap.xml`);
      console.log(`  Robots     : http://localhost:${PORT}/robots.txt`);
      console.log('  Admin Login: admin@gmail.com / admin@123');
      console.log('  Demo User  : collector@mkhorology.in / demo@123');
      console.log('=====================================================');
      console.log('');
    });
  })
  .catch((err) => {
    console.error('Failed to start MK Horology server:', err);
    process.exit(1);
  });
